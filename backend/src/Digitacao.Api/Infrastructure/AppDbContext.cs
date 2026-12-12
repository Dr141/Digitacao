using Digitacao.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace Digitacao.Api.Infrastructure;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Level> Levels => Set<Level>();
    public DbSet<UserLevelProgress> UserLevelProgresses => Set<UserLevelProgress>();
    public DbSet<LessonAttempt> LessonAttempts => Set<LessonAttempt>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("users");
            entity.HasKey(u => u.Id);
            entity.Property(u => u.Name).HasMaxLength(140).IsRequired();
            entity.Property(u => u.Email).HasMaxLength(200).IsRequired();
            entity.HasIndex(u => u.Email).IsUnique();
            entity.Property(u => u.AuthProvider).HasMaxLength(32).IsRequired();
        });

        modelBuilder.Entity<Level>(entity =>
        {
            entity.ToTable("levels");
            entity.HasKey(l => l.Id);
            entity.Property(l => l.Id).ValueGeneratedNever();
            entity.HasIndex(l => l.OrderIndex).IsUnique();
            entity.Property(l => l.ModuleName).HasMaxLength(120).IsRequired();
            entity.Property(l => l.Title).HasMaxLength(160).IsRequired();
            entity.Property(l => l.Difficulty).HasMaxLength(40).IsRequired();
        });

        modelBuilder.Entity<UserLevelProgress>(entity =>
        {
            entity.ToTable("user_level_progress");
            entity.HasKey(p => p.Id);
            entity.HasIndex(p => new { p.UserId, p.LevelId }).IsUnique();
            entity.Property(p => p.BestAccuracy).HasPrecision(5, 2);
            entity.HasOne(p => p.User)
                .WithMany(u => u.LevelProgresses)
                .HasForeignKey(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(p => p.Level)
                .WithMany()
                .HasForeignKey(p => p.LevelId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<LessonAttempt>(entity =>
        {
            entity.ToTable("lesson_attempts");
            entity.HasKey(a => a.Id);
            entity.HasIndex(a => new { a.UserId, a.CreatedAt });
            entity.Property(a => a.Accuracy).HasPrecision(5, 2);
            entity.Property(a => a.Mode).HasMaxLength(40).IsRequired();
            entity.HasOne(a => a.User)
                .WithMany(u => u.Attempts)
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
