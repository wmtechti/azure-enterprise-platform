using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using ServiceDesk.Core.Interfaces;
using ServiceDesk.Infrastructure.Data;
using ServiceDesk.Infrastructure.Repositories;
using ServiceDesk.Infrastructure.Services;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// CORS — the SPA (Vite dev server on :5173, or the nginx-served build in
// Docker) is a different origin from this API (:5000), so without this every
// browser call is blocked. Origins come from CORS_ALLOWED_ORIGINS
// (comma-separated) / Cors:AllowedOrigins; the local dev origins are always
// allowed. Set CORS_ALLOWED_ORIGINS="*" only for local demo — never in prod,
// where the real frontend origin(s) must be listed explicitly.
var corsOrigins = new List<string> { "http://localhost:5173", "http://localhost:3000" };
var corsConfig = builder.Configuration["CORS_ALLOWED_ORIGINS"]
    ?? builder.Configuration["Cors:AllowedOrigins"];
if (!string.IsNullOrWhiteSpace(corsConfig))
{
    corsOrigins.AddRange(corsConfig.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries));
}
var allowAnyOrigin = corsOrigins.Contains("*");

builder.Services.AddCors(options =>
{
    options.AddPolicy("ServiceDeskCors", policy =>
    {
        if (allowAnyOrigin)
            policy.AllowAnyOrigin();
        else
            policy.WithOrigins(corsOrigins.Distinct().ToArray());
        policy.AllowAnyHeader().AllowAnyMethod();
    });
});

// Swagger/OpenAPI
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Service Desk API",
        Version = "v1",
        Description = "API para Gestão de Chamados / Service Desk"
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "Informe apenas o token JWT obtido em /api/Auth/login (o prefixo Bearer é adicionado automaticamente).",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// Database
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? builder.Configuration["DATABASE_URL"]
    ?? "Host=localhost;Port=5432;Database=servicedesk;Username=user;Password=password";

builder.Services.AddDbContext<ServiceDeskDbContext>(options =>
    options.UseNpgsql(connectionString));

// JWT Authentication
var jwtSecret = builder.Configuration["Jwt:Secret"] ?? "your-super-secret-jwt-key-change-in-production";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "ServiceDeskAPI";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "ServiceDeskClient";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtAudience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// Dependency Injection
builder.Services.AddScoped<ITicketRepository, TicketRepository>();
builder.Services.AddScoped<ITicketHistoryRepository, TicketHistoryRepository>();
builder.Services.AddScoped<ITicketAttachmentRepository, TicketAttachmentRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();

builder.Services.AddScoped<ITicketService, TicketService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();
builder.Services.AddScoped<IPasswordHasher, PasswordHasher>();

// Health Checks
builder.Services.AddHealthChecks()
    .AddNpgSql(connectionString);

var app = builder.Build();

// Configure the HTTP request pipeline
var enableSwagger = app.Environment.IsDevelopment()
    || !string.Equals(Environment.GetEnvironmentVariable("ENABLE_SWAGGER"), "false", StringComparison.OrdinalIgnoreCase);

if (enableSwagger)
{
    app.UseSwagger(c =>
    {
        c.SerializeAsV2 = true;
    });
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Service Desk API v1");
        c.RoutePrefix = "swagger";
    });
}

// Only redirect in Development: in the Docker container the app is behind
// plain HTTP (ASPNETCORE_ENVIRONMENT=Production), where UseHttpsRedirection
// would 307 every request and break /health. TLS termination is the
// reverse proxy's job in production (Fase 2+).
if (app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

// Fase 1 pragmatism: no EF migrations yet, so EnsureCreated() creates the
// tables (idempotent) and applies HasData seeds at startup. Compose gates
// this on the db healthcheck (pg_isready). Migrations arrive in Fase 2.
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ServiceDeskDbContext>();
    try
    {
        db.Database.EnsureCreated();
    }
    catch (Exception ex)
    {
        app.Logger.LogError(ex, "EnsureCreated failed -- database may not be ready yet");
    }
}

// CORS must run before auth so preflight (OPTIONS) requests from the SPA
// are answered without requiring a JWT.
app.UseCors("ServiceDeskCors");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Health check endpoint
app.MapHealthChecks("/health");

app.Run();
