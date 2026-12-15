using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using ServiceDesk.Core.DTOs;
using ServiceDesk.Core.Entities;
using ServiceDesk.Infrastructure.Data;
using ServiceDesk.Infrastructure.Repositories;
using ServiceDesk.Infrastructure.Services;

namespace ServiceDesk.Tests;

public class TicketServiceTests
{
    private ServiceDeskDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<ServiceDeskDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        return new ServiceDeskDbContext(options);
    }

    private ITicketService CreateService(ServiceDeskDbContext context)
    {
        var ticketRepo = new TicketRepository(context);
        var historyRepo = new TicketHistoryRepository(context);
        var attachmentRepo = new TicketAttachmentRepository(context);
        var userRepo = new UserRepository(context);
        return new TicketService(ticketRepo, historyRepo, attachmentRepo, userRepo);
    }

    [Fact]
    public async Task CreateTicket_ShouldCreateTicketWithCorrectProperties()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);
        var userId = Guid.NewGuid();
        var dto = new CreateTicketDto(
            Title: "Test Ticket",
            Description: "Test Description",
            Priority: TicketPriority.High,
            AssignedToUserId: null
        );

        // Act
        var result = await service.CreateAsync(dto, userId);

        // Assert
        result.Should().NotBeNull();
        result.Title.Should().Be("Test Ticket");
        result.Description.Should().Be("Test Description");
        result.Priority.Should().Be(TicketPriority.High);
        result.Status.Should().Be(TicketStatus.Open);
        result.CreatedByUserId.Should().Be(userId);
        result.Id.Should().NotBeEmpty();
    }

    [Fact]
    public async Task GetByIdAsync_ShouldReturnTicket_WhenExists()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);
        var userId = Guid.NewGuid();
        var created = await service.CreateAsync(new CreateTicketDto("Test", "Desc"), userId);

        // Act
        var result = await service.GetByIdAsync(created.Id);

        // Assert
        result.Should().NotBeNull();
        result!.Id.Should().Be(created.Id);
    }

    [Fact]
    public async Task GetByIdAsync_ShouldReturnNull_WhenNotExists()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);

        // Act
        var result = await service.GetByIdAsync(Guid.NewGuid());

        // Assert
        result.Should().BeNull();
    }

    [Fact]
    public async Task UpdateTicket_ShouldUpdateFieldsAndCreateHistory()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);
        var userId = Guid.NewGuid();
        var created = await service.CreateAsync(new CreateTicketDto("Original", "Desc"), userId);

        // Act
        var updated = await service.UpdateAsync(created.Id, new UpdateTicketDto(
            Title: "Updated Title",
            Status: TicketStatus.InProgress,
            Priority: TicketPriority.Critical
        ), userId);

        // Assert
        updated.Should().NotBeNull();
        updated!.Title.Should().Be("Updated Title");
        updated.Status.Should().Be(TicketStatus.InProgress);
        updated.Priority.Should().Be(TicketPriority.Critical);
        updated.History.Should().NotBeEmpty();
    }

    [Fact]
    public async Task GetAllAsync_ShouldReturnPagedResults()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);
        var userId = Guid.NewGuid();
        
        for (int i = 0; i < 5; i++)
        {
            await service.CreateAsync(new CreateTicketDto($"Ticket {i}", "Desc"), userId);
        }

        // Act
        var result = await service.GetAllAsync(page: 1, pageSize: 3);

        // Assert
        result.Items.Should().HaveCount(3);
        result.TotalCount.Should().Be(5);
        result.Page.Should().Be(1);
        result.PageSize.Should().Be(3);
        result.TotalPages.Should().Be(2);
    }

    [Fact]
    public async Task DeleteAsync_ShouldReturnTrue_WhenDeleted()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);
        var userId = Guid.NewGuid();
        var created = await service.CreateAsync(new CreateTicketDto("To Delete", "Desc"), userId);

        // Act
        var result = await service.DeleteAsync(created.Id);

        // Assert
        result.Should().BeTrue();
        var deleted = await service.GetByIdAsync(created.Id);
        deleted.Should().BeNull();
    }

    [Fact]
    public async Task CountByStatusAsync_ShouldReturnCorrectCount()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);
        var userId = Guid.NewGuid();
        
        await service.CreateAsync(new CreateTicketDto("Open 1", "Desc"), userId);
        await service.CreateAsync(new CreateTicketDto("Open 2", "Desc"), userId);
        var inProgress = await service.CreateAsync(new CreateTicketDto("In Progress", "Desc"), userId);
        await service.UpdateAsync(inProgress.Id, new UpdateTicketDto(Status: TicketStatus.InProgress), userId);

        // Act
        var openCount = await service.CountByStatusAsync(TicketStatus.Open);
        var inProgressCount = await service.CountByStatusAsync(TicketStatus.InProgress);

        // Assert
        openCount.Should().Be(2);
        inProgressCount.Should().Be(1);
    }
}
