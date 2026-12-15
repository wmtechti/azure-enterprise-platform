using ServiceDesk.Core.DTOs;
using ServiceDesk.Core.Entities;
using ServiceDesk.Core.Interfaces;
using ServiceDesk.Infrastructure.Services;

namespace ServiceDesk.Infrastructure.Services;

public interface IAuthService
{
    Task<AuthResponseDto?> LoginAsync(LoginDto dto);
    Task<AuthResponseDto?> RegisterAsync(RegisterDto dto);
    Task<UserDto?> GetUserByIdAsync(Guid id);
}

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenService _jwtTokenService;

    public AuthService(
        IUserRepository userRepository,
        IPasswordHasher passwordHasher,
        IJwtTokenService jwtTokenService)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _jwtTokenService = jwtTokenService;
    }

    public async Task<AuthResponseDto?> LoginAsync(LoginDto dto)
    {
        var user = await _userRepository.GetByEmailAsync(dto.Email);
        if (user == null || !user.IsActive)
            return null;

        if (!_passwordHasher.VerifyPassword(dto.Password, user.PasswordHash))
            return null;

        user.LastLoginAt = DateTime.UtcNow;
        await _userRepository.UpdateAsync(user);

        var token = _jwtTokenService.GenerateToken(user);
        var expiresAt = DateTime.UtcNow.AddMinutes(60);

        return new AuthResponseDto(
            Token: token,
            ExpiresAt: expiresAt,
            User: new UserDto(user.Id, user.Email, user.FullName, user.Role)
        );
    }

    public async Task<AuthResponseDto?> RegisterAsync(RegisterDto dto)
    {
        var existingUser = await _userRepository.GetByEmailAsync(dto.Email);
        if (existingUser != null)
            return null;

        var user = new User
        {
            Email = dto.Email,
            FullName = dto.FullName,
            PasswordHash = _passwordHasher.HashPassword(dto.Password),
            Role = "User"
        };

        var created = await _userRepository.CreateAsync(user);

        var token = _jwtTokenService.GenerateToken(created);
        var expiresAt = DateTime.UtcNow.AddMinutes(60);

        return new AuthResponseDto(
            Token: token,
            ExpiresAt: expiresAt,
            User: new UserDto(created.Id, created.Email, created.FullName, created.Role)
        );
    }

    public async Task<UserDto?> GetUserByIdAsync(Guid id)
    {
        var user = await _userRepository.GetByIdAsync(id);
        if (user == null) return null;
        
        return new UserDto(user.Id, user.Email, user.FullName, user.Role);
    }
}
