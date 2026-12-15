using ServiceDesk.Core.DTOs;
using ServiceDesk.Core.Entities;
using ServiceDesk.Core.Interfaces;

namespace ServiceDesk.Infrastructure.Services;

public interface ITicketService
{
    Task<TicketResponseDto?> GetByIdAsync(Guid id);
    Task<PagedResult<TicketResponseDto>> GetAllAsync(int page = 1, int pageSize = 20);
    Task<IEnumerable<TicketResponseDto>> GetByStatusAsync(TicketStatus status);
    Task<IEnumerable<TicketResponseDto>> GetByAssignedUserAsync(Guid userId);
    Task<IEnumerable<TicketResponseDto>> GetByCreatedByUserAsync(Guid userId);
    Task<TicketResponseDto> CreateAsync(CreateTicketDto dto, Guid createdByUserId);
    Task<TicketResponseDto?> UpdateAsync(Guid id, UpdateTicketDto dto, Guid updatedByUserId);
    Task<bool> DeleteAsync(Guid id);
    Task<int> CountAsync();
    Task<int> CountByStatusAsync(TicketStatus status);
}

public class TicketService : ITicketService
{
    private readonly ITicketRepository _ticketRepository;
    private readonly ITicketHistoryRepository _historyRepository;
    private readonly ITicketAttachmentRepository _attachmentRepository;
    private readonly IUserRepository _userRepository;

    public TicketService(
        ITicketRepository ticketRepository,
        ITicketHistoryRepository historyRepository,
        ITicketAttachmentRepository attachmentRepository,
        IUserRepository userRepository)
    {
        _ticketRepository = ticketRepository;
        _historyRepository = historyRepository;
        _attachmentRepository = attachmentRepository;
        _userRepository = userRepository;
    }

    public async Task<TicketResponseDto?> GetByIdAsync(Guid id)
    {
        var ticket = await _ticketRepository.GetByIdAsync(id);
        if (ticket == null) return null;
        return MapToResponse(ticket);
    }

    public async Task<PagedResult<TicketResponseDto>> GetAllAsync(int page = 1, int pageSize = 20)
    {
        var tickets = await _ticketRepository.GetAllAsync(page, pageSize);
        var totalCount = await _ticketRepository.CountAsync();
        var totalPages = (int)Math.Ceiling((double)totalCount / pageSize);
        
        return new PagedResult<TicketResponseDto>(
            Items: tickets.Select(MapToResponse),
            TotalCount: totalCount,
            Page: page,
            PageSize: pageSize,
            TotalPages: totalPages
        );
    }

    public async Task<IEnumerable<TicketResponseDto>> GetByStatusAsync(TicketStatus status)
    {
        var tickets = await _ticketRepository.GetByStatusAsync(status);
        return tickets.Select(MapToResponse);
    }

    public async Task<IEnumerable<TicketResponseDto>> GetByAssignedUserAsync(Guid userId)
    {
        var tickets = await _ticketRepository.GetByAssignedUserAsync(userId);
        return tickets.Select(MapToResponse);
    }

    public async Task<IEnumerable<TicketResponseDto>> GetByCreatedByUserAsync(Guid userId)
    {
        var tickets = await _ticketRepository.GetByCreatedByUserAsync(userId);
        return tickets.Select(MapToResponse);
    }

    public async Task<TicketResponseDto> CreateAsync(CreateTicketDto dto, Guid createdByUserId)
    {
        var ticket = new Ticket
        {
            Title = dto.Title,
            Description = dto.Description,
            Priority = dto.Priority,
            AssignedToUserId = dto.AssignedToUserId,
            CreatedByUserId = createdByUserId
        };

        var created = await _ticketRepository.CreateAsync(ticket);

        // Add history entry
        await _historyRepository.CreateAsync(new TicketHistory
        {
            TicketId = created.Id,
            FieldName = "Created",
            OldValue = null,
            NewValue = $"Ticket created with status {created.Status}",
            ChangedByUserId = createdByUserId
        });

        return await GetByIdAsync(created.Id) ?? MapToResponse(created);
    }

    public async Task<TicketResponseDto?> UpdateAsync(Guid id, UpdateTicketDto dto, Guid updatedByUserId)
    {
        var ticket = await _ticketRepository.GetByIdAsync(id);
        if (ticket == null) return null;

        var changes = new List<(string Field, string? Old, string? New)>();

        if (dto.Title != null && dto.Title != ticket.Title)
        {
            changes.Add(("Title", ticket.Title, dto.Title));
            ticket.Title = dto.Title;
        }

        if (dto.Description != null && dto.Description != ticket.Description)
        {
            changes.Add(("Description", ticket.Description, dto.Description));
            ticket.Description = dto.Description;
        }

        if (dto.Status.HasValue && dto.Status != ticket.Status)
        {
            changes.Add(("Status", ticket.Status.ToString(), dto.Status.ToString()));
            ticket.Status = dto.Status.Value;
            
            if (dto.Status == TicketStatus.Resolved)
                ticket.ResolvedAt = DateTime.UtcNow;
            else if (dto.Status == TicketStatus.Closed)
                ticket.ClosedAt = DateTime.UtcNow;
        }

        if (dto.Priority.HasValue && dto.Priority != ticket.Priority)
        {
            changes.Add(("Priority", ticket.Priority.ToString(), dto.Priority.ToString()));
            ticket.Priority = dto.Priority.Value;
        }

        if (dto.AssignedToUserId.HasValue && dto.AssignedToUserId != ticket.AssignedToUserId)
        {
            changes.Add(("AssignedToUserId", ticket.AssignedToUserId?.ToString(), dto.AssignedToUserId.ToString()));
            ticket.AssignedToUserId = dto.AssignedToUserId;
        }

        await _ticketRepository.UpdateAsync(ticket);

        // Add history entries
        foreach (var change in changes)
        {
            await _historyRepository.CreateAsync(new TicketHistory
            {
                TicketId = ticket.Id,
                FieldName = change.Field,
                OldValue = change.Old,
                NewValue = change.New,
                ChangedByUserId = updatedByUserId
            });
        }

        return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        return await _ticketRepository.DeleteAsync(id);
    }

    public async Task<int> CountAsync()
    {
        return await _ticketRepository.CountAsync();
    }

    public async Task<int> CountByStatusAsync(TicketStatus status)
    {
        return await _ticketRepository.CountByStatusAsync(status);
    }

    private static TicketResponseDto MapToResponse(Ticket ticket)
    {
        return new TicketResponseDto(
            Id: ticket.Id,
            Title: ticket.Title,
            Description: ticket.Description,
            Status: ticket.Status,
            Priority: ticket.Priority,
            AssignedToUserId: ticket.AssignedToUserId,
            CreatedByUserId: ticket.CreatedByUserId,
            CreatedAt: ticket.CreatedAt,
            UpdatedAt: ticket.UpdatedAt,
            ResolvedAt: ticket.ResolvedAt,
            ClosedAt: ticket.ClosedAt,
            History: ticket.History.Select(h => new TicketHistoryDto(
                h.Id, h.TicketId, h.FieldName, h.OldValue, h.NewValue, h.ChangedByUserId, h.ChangedAt)),
            Attachments: ticket.Attachments.Select(a => new TicketAttachmentDto(
                a.Id, a.TicketId, a.FileName, a.ContentType, a.FileSize, a.StoragePath, a.UploadedByUserId, a.UploadedAt))
        );
    }
}
