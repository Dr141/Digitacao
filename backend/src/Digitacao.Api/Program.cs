using Digitacao.Api.Domain;
using Digitacao.Api.Features.Auth;
using Digitacao.Api.Features.Levels;
using Digitacao.Api.Features.Progress;
using Digitacao.Api.Infrastructure;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy
            .AllowAnyOrigin()
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var postgresConn = builder.Configuration.GetConnectionString("Postgres")
                   ?? "Host=localhost;Port=5432;Database=digitacao;Username=digitacao;Password=digitacao_pwd";
builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(postgresConn));

var redisConn = builder.Configuration.GetConnectionString("Redis") ?? "localhost:6379,abortConnect=false";
if (!redisConn.Contains("abortConnect", StringComparison.OrdinalIgnoreCase))
{
    redisConn += ",abortConnect=false";
}
builder.Services.AddSingleton<IConnectionMultiplexer>(_ => ConnectionMultiplexer.Connect(redisConn));
builder.Services.AddScoped<RedisProgressStore>();

builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddSingleton<JwtTokenService>();

var tempJwt = new JwtTokenService(builder.Configuration);
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = tempJwt.Issuer,
            ValidateAudience = true,
            ValidAudience = tempJwt.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = tempJwt.GetSigningKey(),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(2)
        };
    });

builder.Services.AddAuthorization();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

// Startup database schema creation & 9-level ABNT2 curriculum seed with resilient retry
using (var scope = app.Services.CreateScope())
{
    var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("StartupSeeder");
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var redisStore = scope.ServiceProvider.GetRequiredService<RedisProgressStore>();

    for (var attempt = 1; attempt <= 10; attempt++)
    {
        try
        {
            await LevelSeeder.SeedAsync(db);
            await redisStore.InvalidateCatalogAsync();
            logger.LogInformation("PostgreSQL schema ensured and 9 pedagogical ABNT2 levels seeded.");
            break;
        }
        catch (Exception ex) when (attempt < 10)
        {
            logger.LogWarning(ex, "Waiting for PostgreSQL to become ready (attempt {Attempt}/10)...", attempt);
            await Task.Delay(TimeSpan.FromSeconds(2));
        }
    }
}

app.MapGet("/health", async (AppDbContext db, IConnectionMultiplexer redisMux) =>
{
    var pgHealthy = false;
    var redisHealthy = false;

    try
    {
        pgHealthy = await db.Database.CanConnectAsync();
    }
    catch
    {
        pgHealthy = false;
    }

    try
    {
        var pong = await redisMux.GetDatabase().PingAsync();
        redisHealthy = pong.TotalMilliseconds >= 0;
    }
    catch
    {
        redisHealthy = false;
    }

    var allHealthy = pgHealthy && redisHealthy;
    var payload = new
    {
        status = allHealthy ? "Healthy" : "Degraded",
        postgres = pgHealthy ? "Healthy" : "Unhealthy",
        redis = redisHealthy ? "Healthy" : "Unhealthy",
        timestampUtc = DateTime.UtcNow
    };

    return allHealthy ? Results.Ok(payload) : Results.Json(payload, statusCode: 503);
});

app.MapAuthEndpoints();
app.MapLevelsEndpoints();
app.MapProgressEndpoints();

app.Run();

public partial class Program;
