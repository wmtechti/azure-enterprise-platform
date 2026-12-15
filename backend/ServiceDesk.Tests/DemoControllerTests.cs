using System.Security.Claims;
using FluentAssertions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ServiceDesk.Api.Controllers;
using ServiceDesk.Core.Entities;
using ServiceDesk.Infrastructure.Data;

namespace ServiceDesk.Tests;

public class DemoControllerTests
{
    private static ServiceDeskDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<ServiceDeskDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        return new ServiceDeskDbContext(options);
    }

    private static DemoController CreateController(ServiceDeskDbContext context, Guid userId, string role = "Admin")
    {
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
            new Claim(ClaimTypes.Role, role)
        };
        var identity = new ClaimsIdentity(claims, "TestAuth");
        var principal = new ClaimsPrincipal(identity);

        return new DemoController(context)
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext { User = principal }
            }
        };
    }

    [Fact]
    public void DemoController_ShouldRequireAdminRole()
    {
        var authorizeAttr = typeof(DemoController)
            .GetCustomAttributes(typeof(AuthorizeAttribute), inherit: true)
            .OfType<AuthorizeAttribute>()
            .SingleOrDefault();

        authorizeAttr.Should().NotBeNull();
        authorizeAttr!.Roles.Should().Be("Admin");
    }

    [Fact]
    public async Task Seed_ShouldCreate12Tickets_ThreePerStatus_WithHistory()
    {
        // Arrange
        using var context = CreateContext();
        var adminId = Guid.NewGuid();
        var controller = CreateController(context, adminId);

        // Act
        var actionResult = await controller.Seed();

        // Assert
        var okResult = actionResult.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value.Should().BeOfType<DemoSeedResponse>().Subject;

        response.Created.Should().Be(12);
        response.ByStatus.Open.Should().Be(3);
        response.ByStatus.InProgress.Should().Be(3);
        response.ByStatus.Resolved.Should().Be(3);
        response.ByStatus.Closed.Should().Be(3);

        var tickets = await context.Tickets.Include(t => t.History).ToListAsync();
        tickets.Should().HaveCount(12);
        tickets.Count(t => t.Status == TicketStatus.Open).Should().Be(3);
        tickets.Count(t => t.Status == TicketStatus.InProgress).Should().Be(3);
        tickets.Count(t => t.Status == TicketStatus.Resolved).Should().Be(3);
        tickets.Count(t => t.Status == TicketStatus.Closed).Should().Be(3);
        tickets.Should().OnlyContain(t => t.CreatedByUserId == adminId);
        tickets.Should().OnlyContain(t => t.History.Count >= 1);

        var historiesCount = await context.TicketHistories.CountAsync();
        historiesCount.Should().BeGreaterThanOrEqualTo(12);
    }

    [Fact]
    public async Task Clear_ShouldRemoveTicketsHistoriesAndAttachments_WhilePreservingUsers()
    {
        // Arrange
        using var context = CreateContext();
        var adminUser = new User
        {
            Id = Guid.NewGuid(),
            Email = "admin@servicedesk.local",
            FullName = "Admin",
            PasswordHash = "hash",
            Role = "Admin",
            IsActive = true
        };
        context.Users.Add(adminUser);
        await context.SaveChangesAsync();

        var controller = CreateController(context, adminUser.Id);
        await controller.Seed();

        var firstTicket = await context.Tickets.FirstAsync();
        context.TicketAttachments.Add(new TicketAttachment
        {
            TicketId = firstTicket.Id,
            FileName = "evidencia.png",
            ContentType = "image/png",
            FileSize = 1024,
            StoragePath = "/tmp/evidencia.png",
            UploadedByUserId = adminUser.Id
        });
        await context.SaveChangesAsync();

        // Act
        var actionResult = await controller.Clear();

        // Assert
        var okResult = actionResult.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value.Should().BeOfType<DemoClearResponse>().Subject;

        response.ClearedTickets.Should().Be(12);
        (await context.Tickets.CountAsync()).Should().Be(0);
        (await context.TicketHistories.CountAsync()).Should().Be(0);
        (await context.TicketAttachments.CountAsync()).Should().Be(0);

        var remainingUsers = await context.Users.ToListAsync();
        remainingUsers.Should().ContainSingle(u => u.Id == adminUser.Id && u.Email == "admin@servicedesk.local");
    }
}
