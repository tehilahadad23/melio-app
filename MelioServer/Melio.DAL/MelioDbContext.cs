using Melio.DAL.Entities;
using Microsoft.EntityFrameworkCore;

namespace Melio.DAL
{
    /// <summary>
    /// The database context for Melio.
    /// Holds the tables, manages the connection, and tracks changes.
    /// </summary>
    public class MelioDbContext : DbContext
    {
        public MelioDbContext(DbContextOptions<MelioDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Doctor> Doctors { get; set; }
        public DbSet<MedicalTask> Tasks { get; set; }
        public DbSet<Document> Documents { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(u => u.Id);
                entity.Property(u => u.Email).IsRequired().HasMaxLength(256);
                entity.Property(u => u.PasswordHash).IsRequired().HasMaxLength(256);
                entity.Property(u => u.FirstName).HasMaxLength(100);
                entity.Property(u => u.LastName).HasMaxLength(100);
                entity.Property(u => u.Phone).HasMaxLength(20);
                entity.Property(u => u.Gender).HasMaxLength(20);

                // Two users cannot share the same email.
                entity.HasIndex(u => u.Email).IsUnique();
            });

            modelBuilder.Entity<Doctor>(entity =>
            {
                entity.HasKey(d => d.Id);
                entity.Property(d => d.Name).IsRequired().HasMaxLength(150);
                entity.Property(d => d.Specialty).HasMaxLength(100);
                entity.Property(d => d.HealthFund).HasMaxLength(50);
                entity.Property(d => d.Phone).HasMaxLength(20);
                entity.Property(d => d.Email).HasMaxLength(256);
                entity.Property(d => d.Address).HasMaxLength(300);

                entity.HasOne(d => d.User)
                      .WithMany(u => u.Doctors)
                      .HasForeignKey(d => d.UserId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<MedicalTask>(entity =>
            {
                entity.HasKey(t => t.Id);
                entity.Property(t => t.Text).IsRequired().HasMaxLength(500);

                entity.HasOne(t => t.User)
                      .WithMany(u => u.Tasks)
                      .HasForeignKey(t => t.UserId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<Document>(entity =>
            {
                entity.HasKey(d => d.Id);
                entity.Property(d => d.Name).IsRequired().HasMaxLength(200);
                entity.Property(d => d.FileUrl).IsRequired().HasMaxLength(500);
                entity.Property(d => d.Type).HasMaxLength(100);
                entity.Property(d => d.SubFolder).HasMaxLength(100);

                entity.HasOne(d => d.User)
                      .WithMany(u => u.Documents)
                      .HasForeignKey(d => d.UserId)
                      .OnDelete(DeleteBehavior.Cascade);
            });
        }
    }
}