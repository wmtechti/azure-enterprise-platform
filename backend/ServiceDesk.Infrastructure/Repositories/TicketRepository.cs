using Microsoft.EntityFrameworkCore;
using ServiceDesk.Core.Entities;
using ServiceDesk.Core.Interfaces;
using ServiceDesk.Infrastructure.Data;

namespace ServiceDesk.Infrastructure.Repositories;

public class TicketRepository : ITicketRepository
{
    private readonly ServiceDeskDbContext _context;

    public TicketRepository(ServiceDeskDbContext context)
    {
        _context = context;
    }

    public async Task<Ticket?> GetByIdAsync(Guid id)
    {
        return await _context.Tickets
            .Include(t => t.History)
            .Include(t => t.Attachments)
            .FirstOrDefaultAsync(t => t.Id == id);
    }

    public async Task<IEnumerable<Ticket>> GetAllAsync(int page = 1, int pageSize = 20)
    {
        return await _context.Tickets
            .Include(t => t.History)
            .Include(t => t.Attachments)
            .OrderByDescending(t => t.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();
    }

    public async Task<IEnumerable<Ticket>> GetByStatusAsync(TicketStatus status)
    {
        return await _context.Tickets
            .Include(t => t.History)
            .Include(t => t.Attachments)
            .Where(t => t.Status == status)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<Ticket>> GetByAssignedUserAsync(Guid userId)
    {
        return await _context.Tickets
            .Include(t => t.History)
            .Include(t => t.Attachments)
            .Where(t => t.AssignedToUserId == userId)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<Ticket>> GetByCreatedByUserAsync(Guid userId)
    {
        return await _context.Tickets
            .Include(t => t.History)
            .Include(t => t.Attachments)
            .Where(t => t.CreatedByUserId == userId)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();
    }

    public async Task<Ticket> CreateAsync(Ticket ticket)
    {
        _context.Tickets.Add(ticket);
        await _context.SaveChangesAsync();
        return ticket;
    }

    public async Task<Ticket> UpdateAsync(Ticket ticket)
    {
        ticket.UpdatedAt = DateTime.UtcNow;
        _context.Tickets.Update(ticket);
        await _context.SaveChangesAsync();
        return ticket;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var ticket = await _context.Tickets.FindAsync(id);
        if (ticket == null) return false;
        
        _context.Tickets.Remove(ticket);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<int> CountAsync()
    {
        return await _context.Tickets.CountAsync();
    }

    public async Task<int> CountByStatusAsync(TicketStatus status)
    {
        return await _context.Tickets.CountAsync(t => t.Status == status);
    }
}

public class TicketHistoryRepository : ITicketHistoryRepository
{
    private readonly ServiceDeskDbContext _context;

    public TicketHistoryRepository(ServiceDeskDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<TicketHistory>> GetByTicketIdAsync(Guid ticketId)
    {
        return await _context.TicketHistories
            .Where(h => h.TicketId == ticketId)
            .OrderByDescending(h => h.ChangedAt)
            .ToListAsync();
    }

    public async Task<TicketHistory> CreateAsync(TicketHistory history)
    {
        _context.TicketHistories.Add(history);
        await _context.SaveChangesAsync();
        return history;
    }
}

public class TicketAttachmentRepository : ITicketAttachmentRepository
{
    private readonly ServiceDeskDbContext _context;

    public TicketAttachmentRepository(ServiceDeskDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<TicketAttachment>> GetByTicketIdAsync(Guid ticketId)
    {
        return await _context.TicketAttachments
            .Where(a => a.TicketId == ticketId)
            .OrderByDescending(a => a.UploadedAt)
            .ToListAsync();
    }

    public async Task<TicketAttachment> CreateAsync(TicketAttachment attachment)
    {
        _context.TicketAttachments.Add(attachment);
        await _context.SaveChangesAsync();
        return attachment;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var attachment = await _context.TicketAttachments.FindAsync(id);
        if (attachment == null) return false;
        
        _context.TicketAttachments.Remove(attachment);
        await _context.SaveChangesAsync();
        return true;
    }
}

public class UserRepository : IUserRepository
{
    private readonly ServiceDeskDbContext _context;

    public UserRepository(ServiceDeskDbContext context)
    {
        _context = context;
    }

    public async Task<User?> GetByIdAsync(Guid id)
    {
        return await _context.Users.FindAsync(id);
    }

    public async Task<User?> GetByEmailAsync(string email)
    {
        return await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
    }

    public async Task<IEnumerable<User>> GetAllAsync()
    {
        return await _context.Users.Where(u => u.IsActive).ToListAsync();
    }

    public async Task<User> CreateAsync(User user)
    {
        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        return user;
    }

    public async Task<User> UpdateAsync(User user)
    {
        _context.Users.Update(user);
        await _context.SaveChangesAsync();
        return user;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return false;
        
        _context.Users.Remove(user);
        await _context.SaveChangesAsync();
        return true;
    }
}
