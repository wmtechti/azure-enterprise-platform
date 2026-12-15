using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using ServiceDesk.Core.DTOs;
using ServiceDesk.Core.Entities;
using ServiceDesk.Infrastructure.Data;
using ServiceDesk.Infrastructure.Repositories;
using ServiceDesk.Infrastructure.Services;

namespace ServiceDesk.Tests;

public class AuthServiceTests
{
    private ServiceDeskDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<ServiceDeskDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        return new ServiceDeskDbContext(options);
    }

    private IAuthService CreateService(ServiceDeskDbContext context)
    {
        var userRepo = new UserRepository(context);
        var passwordHasher = new PasswordHasher();
        
        var configDict = new Dictionary<string, string?>
        {
            ["Jwt:Secret"] = "test-secret-key-for-testing-purposes-only-32-chars",
            ["Jwt:Issuer"] = "ServiceDeskAPI",
            ["Jwt:Audience"] = "ServiceDeskClient",
            ["Jwt:ExpiryMinutes"] = "60"
        };
        
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(configDict)
            .Build();
        
        var jwtTokenService = new JwtTokenService(configuration);
        return new AuthService(userRepo, passwordHasher, jwtTokenService);
    }

    [Fact]
    public async Task RegisterAsync_ShouldCreateUserAndReturnToken()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);
        var dto = new RegisterDto("test@example.com", "Password123", "Test User");

        // Act
        var result = await service.RegisterAsync(dto);

        // Assert
        result.Should().NotBeNull();
        result!.Token.Should().NotBeNullOrEmpty();
        result.User.Email.Should().Be("test@example.com");
        result.User.FullName.Should().Be("Test User");
        result.User.Role.Should().Be("User");
        result.ExpiresAt.Should().BeAfter(DateTime.UtcNow);
    }

    [Fact]
    public async Task RegisterAsync_ShouldReturnNull_WhenEmailExists()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);
        var dto = new RegisterDto("test@example.com", "Password123", "Test User");
        await service.RegisterAsync(dto);

        // Act
        var result = await service.RegisterAsync(dto);

        // Assert
        result.Should().BeNull();
    }

    [Fact]
    public async Task LoginAsync_ShouldReturnToken_WhenCredentialsValid()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);
        await service.RegisterAsync(new RegisterDto("test@example.com", "Password123", "Test User"));

        // Act
        var result = await service.LoginAsync(new LoginDto("test@example.com", "Password123"));

        // Assert
        result.Should().NotBeNull();
        result!.Token.Should().NotBeNullOrEmpty();
        result.User.Email.Should().Be("test@example.com");
    }

    [Fact]
    public async Task LoginAsync_ShouldReturnNull_WhenPasswordInvalid()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);
        await service.RegisterAsync(new RegisterDto("test@example.com", "Password123", "Test User"));

        // Act
        var result = await service.LoginAsync(new LoginDto("test@example.com", "WrongPassword"));

        // Assert
        result.Should().BeNull();
    }

    [Fact]
    public async Task LoginAsync_ShouldReturnNull_WhenUserNotExists()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);

        // Act
        var result = await service.LoginAsync(new LoginDto("nonexistent@example.com", "Password123"));

        // Assert
        result.Should().BeNull();
    }

    [Fact]
    public async Task GetUserByIdAsync_ShouldReturnUser_WhenExists()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);
        var registerResult = await service.RegisterAsync(new RegisterDto("test@example.com", "Password123", "Test User"));

        // Act
        var result = await service.GetUserByIdAsync(registerResult!.User.Id);

        // Assert
        result.Should().NotBeNull();
        result!.Id.Should().Be(registerResult.User.Id);
        result.Email.Should().Be("test@example.com");
    }

    [Fact]
    public async Task GetUserByIdAsync_ShouldReturnNull_WhenNotExists()
    {
        // Arrange
        using var context = CreateContext();
        var service = CreateService(context);

        // Act
        var result = await service.GetUserByIdAsync(Guid.NewGuid());

        // Assert
        result.Should().BeNull();
    }
}
