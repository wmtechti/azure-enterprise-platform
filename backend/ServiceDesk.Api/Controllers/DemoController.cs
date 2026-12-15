using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ServiceDesk.Core.Entities;
using ServiceDesk.Infrastructure.Data;

namespace ServiceDesk.Api.Controllers;

public record DemoByStatusSummary(int Open, int InProgress, int Resolved, int Closed);
public record DemoSeedResponse(int Created, DemoByStatusSummary ByStatus);
public record DemoClearResponse(int ClearedTickets);

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
[Produces("application/json")]
public class DemoController : ControllerBase
{
    private readonly ServiceDeskDbContext _context;

    public DemoController(ServiceDeskDbContext context)
    {
        _context = context;
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value;
        return Guid.TryParse(userIdClaim, out var userId) ? userId : Guid.Empty;
    }

    [HttpPost("seed")]
    [ProducesResponseType(typeof(DemoSeedResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<DemoSeedResponse>> Seed()
    {
        var userId = GetCurrentUserId();
        if (userId == Guid.Empty)
            return Unauthorized();

        var now = DateTime.UtcNow;

        var definitions = new (string Title, string Description, TicketStatus Status, TicketPriority Priority, int HoursAgo)[]
        {
            // Open (3)
            (
                "VPN corporativa falhando na autenticação MFA",
                "Usuários remotos relatam erro de timeout ao validar o segundo fator (MFA) no client VPN desde 08h30.",
                TicketStatus.Open,
                TicketPriority.Critical,
                2
            ),
            (
                "Solicitação de acesso ao repositório Git e pipeline CI/CD",
                "Novo integrante do time de engenharia precisa de permissão de leitura/escrita e aprovação de deploy em staging.",
                TicketStatus.Open,
                TicketPriority.Medium,
                5
            ),
            (
                "Impressora do 3º andar com fila travada",
                "Documentos enviados para a impressora de rede permanecem na fila como 'Imprimindo' sem saída física.",
                TicketStatus.Open,
                TicketPriority.Low,
                8
            ),

            // InProgress (3)
            (
                "Lentidão severa no ERP financeiro após atualização",
                "Módulo de contas a pagar apresenta tempo de resposta acima de 18 segundos durante emissão de relatórios.",
                TicketStatus.InProgress,
                TicketPriority.Critical,
                14
            ),
            (
                "Erro 502 intermitente no portal de clientes",
                "Gateway retorna Bad Gateway em ~10% das requisições no horário de pico; equipe verificando health checks.",
                TicketStatus.InProgress,
                TicketPriority.High,
                20
            ),
            (
                "Configuração de estação de trabalho para novo colaborador",
                "Preparação de notebook com imagem corporativa, criptografia de disco e ferramentas de desenvolvimento.",
                TicketStatus.InProgress,
                TicketPriority.Medium,
                26
            ),

            // Resolved (3)
            (
                "Certificado SSL expirado no ambiente de homologação",
                "Renovação automática do certificado TLS falhou; novo certificado emitido e aplicado no ingress.",
                TicketStatus.Resolved,
                TicketPriority.High,
                36
            ),
            (
                "Desbloqueio de conta e reset de senha no Active Directory",
                "Conta bloqueada após tentativas inválidas em dispositivo móvel; credenciais redefinidas e MFA revalidado.",
                TicketStatus.Resolved,
                TicketPriority.Medium,
                48
            ),
            (
                "Falha na sincronização de e-mails no Outlook corporativo",
                "Perfil OST corrompido impedia recebimento de mensagens; cache reconstruído e sincronização normalizada.",
                TicketStatus.Resolved,
                TicketPriority.Low,
                60
            ),

            // Closed (3)
            (
                "Indisponibilidade parcial no banco de dados PostgreSQL",
                "Pool de conexões atingiu o limite máximo após job em lote; conexões ociosas encerradas e limite ajustado.",
                TicketStatus.Closed,
                TicketPriority.Critical,
                72
            ),
            (
                "Atualização de licença Microsoft 365 para equipe comercial",
                "Atribuição de licenças Business Premium concluída para cinco analistas recém-promovidos.",
                TicketStatus.Closed,
                TicketPriority.Low,
                96
            ),
            (
                "Ajuste de regras de firewall para integração com parceiro",
                "Liberação de tráfego TLS de saída para endpoint do gateway de pagamentos homologada e validada.",
                TicketStatus.Closed,
                TicketPriority.High,
                120
            )
        };

        var tickets = new List<Ticket>(definitions.Length);

        foreach (var def in definitions)
        {
            var createdAt = now.AddHours(-def.HoursAgo);
            var inProgressAt = createdAt.AddHours(1);
            var resolvedAt = createdAt.AddHours(3);
            var closedAt = createdAt.AddHours(5);

            var updatedAt = def.Status switch
            {
                TicketStatus.Open => createdAt,
                TicketStatus.InProgress => inProgressAt,
                TicketStatus.Resolved => resolvedAt,
                TicketStatus.Closed => closedAt,
                _ => createdAt
            };

            var ticket = new Ticket
            {
                Title = def.Title,
                Description = def.Description,
                Status = def.Status,
                Priority = def.Priority,
                CreatedByUserId = userId,
                AssignedToUserId = def.Status == TicketStatus.Open ? null : userId,
                CreatedAt = createdAt,
                UpdatedAt = updatedAt,
                ResolvedAt = def.Status is TicketStatus.Resolved or TicketStatus.Closed ? resolvedAt : null,
                ClosedAt = def.Status == TicketStatus.Closed ? closedAt : null
            };

            ticket.History.Add(new TicketHistory
            {
                TicketId = ticket.Id,
                FieldName = "Created",
                OldValue = null,
                NewValue = $"Chamado criado com status {TicketStatus.Open}",
                ChangedByUserId = userId,
                ChangedAt = createdAt
            });

            if (def.Status is TicketStatus.InProgress or TicketStatus.Resolved or TicketStatus.Closed)
            {
                ticket.History.Add(new TicketHistory
                {
                    TicketId = ticket.Id,
                    FieldName = "Status",
                    OldValue = TicketStatus.Open.ToString(),
                    NewValue = TicketStatus.InProgress.ToString(),
                    ChangedByUserId = userId,
                    ChangedAt = inProgressAt
                });
            }

            if (def.Status is TicketStatus.Resolved or TicketStatus.Closed)
            {
                ticket.History.Add(new TicketHistory
                {
                    TicketId = ticket.Id,
                    FieldName = "Status",
                    OldValue = TicketStatus.InProgress.ToString(),
                    NewValue = TicketStatus.Resolved.ToString(),
                    ChangedByUserId = userId,
                    ChangedAt = resolvedAt
                });
            }

            if (def.Status == TicketStatus.Closed)
            {
                ticket.History.Add(new TicketHistory
                {
                    TicketId = ticket.Id,
                    FieldName = "Status",
                    OldValue = TicketStatus.Resolved.ToString(),
                    NewValue = TicketStatus.Closed.ToString(),
                    ChangedByUserId = userId,
                    ChangedAt = closedAt
                });
            }

            tickets.Add(ticket);
        }

        _context.Tickets.AddRange(tickets);
        await _context.SaveChangesAsync();

        var summary = new DemoByStatusSummary(
            Open: tickets.Count(t => t.Status == TicketStatus.Open),
            InProgress: tickets.Count(t => t.Status == TicketStatus.InProgress),
            Resolved: tickets.Count(t => t.Status == TicketStatus.Resolved),
            Closed: tickets.Count(t => t.Status == TicketStatus.Closed)
        );

        return Ok(new DemoSeedResponse(tickets.Count, summary));
    }

    [HttpDelete("clear")]
    [ProducesResponseType(typeof(DemoClearResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<DemoClearResponse>> Clear()
    {
        // Preserva Users para manter autenticação/login funcionando após limpeza.
        var attachments = await _context.TicketAttachments.ToListAsync();
        var histories = await _context.TicketHistories.ToListAsync();
        var tickets = await _context.Tickets.ToListAsync();

        if (attachments.Count > 0)
            _context.TicketAttachments.RemoveRange(attachments);

        if (histories.Count > 0)
            _context.TicketHistories.RemoveRange(histories);

        if (tickets.Count > 0)
            _context.Tickets.RemoveRange(tickets);

        await _context.SaveChangesAsync();

        return Ok(new DemoClearResponse(tickets.Count));
    }
}
