using ServiceDesk.Core.Entities;

namespace ServiceDesk.Core.DTOs;

public record CreateTicketDto(
    string Title,
    string Description,
    TicketPriority Priority = TicketPriority.Medium,
    Guid? AssignedToUserId = null
);

public record UpdateTicketDto(
    string? Title = null,
    string? Description = null,
    TicketStatus? Status = null,
    TicketPriority? Priority = null,
    Guid? AssignedToUserId = null
);

public record TicketResponseDto(
    Guid Id,
    string Title,
    string Description,
    TicketStatus Status,
    TicketPriority Priority,
    Guid? AssignedToUserId,
    Guid CreatedByUserId,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    DateTime? ResolvedAt,
    DateTime? ClosedAt,
    IEnumerable<TicketHistoryDto> History,
    IEnumerable<TicketAttachmentDto> Attachments
);

public record TicketHistoryDto(
    Guid Id,
    Guid TicketId,
    string FieldName,
    string? OldValue,
    string? NewValue,
    Guid ChangedByUserId,
    DateTime ChangedAt
);

public record TicketAttachmentDto(
    Guid Id,
    Guid TicketId,
    string FileName,
    string ContentType,
    long FileSize,
    string StoragePath,
    Guid UploadedByUserId,
    DateTime UploadedAt
);

public record PagedResult<T>(
    IEnumerable<T> Items,
    int TotalCount,
    int Page,
    int PageSize,
    int TotalPages
);

public record LoginDto(
    string Email,
    string Password
);

public record RegisterDto(
    string Email,
    string Password,
    string FullName
);

public record AuthResponseDto(
    string Token,
    DateTime ExpiresAt,
    UserDto User
);

public record UserDto(
    Guid Id,
    string Email,
    string FullName,
    string Role
);
