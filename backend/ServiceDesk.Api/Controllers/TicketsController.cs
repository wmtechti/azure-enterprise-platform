using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ServiceDesk.Core.DTOs;
using ServiceDesk.Core.Entities;
using ServiceDesk.Infrastructure.Services;

namespace ServiceDesk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TicketsController : ControllerBase
{
    private readonly ITicketService _ticketService;

    public TicketsController(ITicketService ticketService)
    {
        _ticketService = ticketService;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        return Guid.TryParse(userIdClaim, out var userId) ? userId : Guid.Empty;
    }

    [HttpGet]
    public async Task<ActionResult<PagedResult<TicketResponseDto>>> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        if (page < 1) page = 1;
        if (pageSize < 1 || pageSize > 100) pageSize = 20;
        
        var result = await _ticketService.GetAllAsync(page, pageSize);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<TicketResponseDto>> GetById(Guid id)
    {
        var ticket = await _ticketService.GetByIdAsync(id);
        if (ticket == null)
            return NotFound();

        return Ok(ticket);
    }

    [HttpGet("status/{status}")]
    public async Task<ActionResult<IEnumerable<TicketResponseDto>>> GetByStatus(TicketStatus status)
    {
        var tickets = await _ticketService.GetByStatusAsync(status);
        return Ok(tickets);
    }

    [HttpGet("my-tickets")]
    public async Task<ActionResult<IEnumerable<TicketResponseDto>>> GetMyTickets()
    {
        var userId = GetCurrentUserId();
        if (userId == Guid.Empty)
            return Unauthorized();

        var tickets = await _ticketService.GetByCreatedByUserAsync(userId);
        return Ok(tickets);
    }

    [HttpGet("assigned-to-me")]
    public async Task<ActionResult<IEnumerable<TicketResponseDto>>> GetAssignedToMe()
    {
        var userId = GetCurrentUserId();
        if (userId == Guid.Empty)
            return Unauthorized();

        var tickets = await _ticketService.GetByAssignedUserAsync(userId);
        return Ok(tickets);
    }

    [HttpPost]
    public async Task<ActionResult<TicketResponseDto>> Create([FromBody] CreateTicketDto dto)
    {
        var userId = GetCurrentUserId();
        if (userId == Guid.Empty)
            return Unauthorized();

        var ticket = await _ticketService.CreateAsync(dto, userId);
        return CreatedAtAction(nameof(GetById), new { id = ticket.Id }, ticket);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<TicketResponseDto>> Update(Guid id, [FromBody] UpdateTicketDto dto)
    {
        var userId = GetCurrentUserId();
        if (userId == Guid.Empty)
            return Unauthorized();

        var ticket = await _ticketService.UpdateAsync(id, dto, userId);
        if (ticket == null)
            return NotFound();

        return Ok(ticket);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var result = await _ticketService.DeleteAsync(id);
        if (!result)
            return NotFound();

        return NoContent();
    }

    [HttpGet("stats")]
    public async Task<ActionResult<object>> GetStats()
    {
        var total = await _ticketService.CountAsync();
        var open = await _ticketService.CountByStatusAsync(TicketStatus.Open);
        var inProgress = await _ticketService.CountByStatusAsync(TicketStatus.InProgress);
        var resolved = await _ticketService.CountByStatusAsync(TicketStatus.Resolved);
        var closed = await _ticketService.CountByStatusAsync(TicketStatus.Closed);

        return Ok(new
        {
            Total = total,
            Open = open,
            InProgress = inProgress,
            Resolved = resolved,
            Closed = closed
        });
    }
}
