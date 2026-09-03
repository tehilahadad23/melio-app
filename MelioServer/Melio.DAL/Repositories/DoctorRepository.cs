using Melio.DAL.Entities;

namespace Melio.DAL.Repositories
{
    /// <summary>
    /// Talks to the database. Contains queries only - no business rules.
    /// </summary>
    public class DoctorRepository : IDoctorRepository
    {
        private readonly MelioDbContext _context;

        // The DbContext arrives through Dependency Injection.
        public DoctorRepository(MelioDbContext context)
        {
            _context = context;
        }

        public List<Doctor> GetAllByUser(int userId)
        {
            return _context.Doctors
                           .Where(d => d.UserId == userId)
                           .ToList();
        }

        public Doctor? GetById(int id)
        {
            return _context.Doctors.FirstOrDefault(d => d.Id == id);
        }

        public Doctor Add(Doctor doctor)
        {
            _context.Doctors.Add(doctor);
            _context.SaveChanges();
            return doctor;
        }

        public Doctor? Update(Doctor doctor)
        {
            var existing = _context.Doctors.FirstOrDefault(d => d.Id == doctor.Id);
            if (existing == null)
                return null;

            existing.Name = doctor.Name;
            existing.Specialty = doctor.Specialty;
            existing.HealthFund = doctor.HealthFund;
            existing.Phone = doctor.Phone;
            existing.Email = doctor.Email;
            existing.Address = doctor.Address;

            _context.SaveChanges();
            return existing;
        }

        public bool Delete(int id)
        {
            var doctor = _context.Doctors.FirstOrDefault(d => d.Id == id);
            if (doctor == null)
                return false;

            _context.Doctors.Remove(doctor);
            _context.SaveChanges();
            return true;
        }
    }
}