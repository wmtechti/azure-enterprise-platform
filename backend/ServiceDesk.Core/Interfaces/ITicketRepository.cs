using ServiceDesk.Core.Entities;

namespace ServiceDesk.Core.Interfaces;

public interface ITicketRepository
{
    Task<Ticket?> GetByIdAsync(Guid id);
    Task<IEnumerable<Ticket>> GetAllAsync(int page = 1, int pageSize = 20);
    Task<IEnumerable<Ticket>> GetByStatusAsync(TicketStatus status);
    Task<IEnumerable<Ticket>> GetByAssignedUserAsync(Guid userId);
    Task<IEnumerable<Ticket>> GetByCreatedByUserAsync(Guid userId);
    Task<Ticket> CreateAsync(Ticket ticket);
    Task<Ticket> UpdateAsync(Ticket ticket);
    Task<bool> DeleteAsync(Guid id);
    Task<int> CountAsync();
    Task<int> CountByStatusAsync(TicketStatus status);
}

public interface ITicketHistoryRepository
{
    Task<IEnumerable<TicketHistory>> GetByTicketIdAsync(Guid ticketId);
    Task<TicketHistory> CreateAsync(TicketHistory history);
}

public interface ITicketAttachmentRepository
{
    Task<IEnumerable<TicketAttachment>> GetByTicketIdAsync(Guid ticketId);
    Task<TicketAttachment> CreateAsync(TicketAttachment attachment);
    Task<bool> DeleteAsync(Guid id);
}

public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id);
    Task<User?> GetByEmailAsync(string email);
    Task<IEnumerable<User>> GetAllAsync();
    Task<User> CreateAsync(User user);
    Task<User> UpdateAsync(User user);
    Task<bool> DeleteAsync(Guid id);
}
