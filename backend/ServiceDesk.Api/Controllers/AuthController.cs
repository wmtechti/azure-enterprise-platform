using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ServiceDesk.Api.DTOs;
using ServiceDesk.Core.DTOs;
using ServiceDesk.Infrastructure.Services;

namespace ServiceDesk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest request)
    {
        var result = await _authService.LoginAsync(new LoginDto(request.Email, request.Password));
        if (result == null)
            return Unauthorized(new { message = "Invalid credentials" });

        return Ok(new AuthResponse(result.Token, result.ExpiresAt, new UserResponse(result.User.Id, result.User.Email, result.User.FullName, result.User.Role)));
    }

    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest request)
    {
        var result = await _authService.RegisterAsync(new RegisterDto(request.Email, request.Password, request.FullName));
        if (result == null)
            return BadRequest(new { message = "Email already registered" });

        return Ok(new AuthResponse(result.Token, result.ExpiresAt, new UserResponse(result.User.Id, result.User.Email, result.User.FullName, result.User.Role)));
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<UserResponse>> GetCurrentUser()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var user = await _authService.GetUserByIdAsync(userId);
        if (user == null)
            return NotFound();

        return Ok(new UserResponse(user.Id, user.Email, user.FullName, user.Role));
    }
}
