using Melio.DAL.Entities;
using Melio.DAL.Repositories;

namespace Melio.BLL.Services
{
    /// <summary>
    /// Business rules for doctors: validation and ownership checks.
    /// Data access itself is delegated to the repository.
    /// </summary>
    public class DoctorService : IDoctorService
    {
        private readonly IDoctorRepository _repository;

        // The repository arrives through Dependency Injection.
        // Note the type is the interface, not the concrete class.
        public DoctorService(IDoctorRepository repository)
        {
            _repository = repository;
        }

        public List<Doctor> GetAll(int userId)
        {
            return _repository.GetAllByUser(userId);
        }

        public Doctor? GetById(int id, int userId)
        {
            var doctor = _repository.GetById(id);

            // Rule: a user may only access their own doctors.
            if (doctor == null || doctor.UserId != userId)
                return null;

            return doctor;
        }

        public Doctor Create(Doctor doctor, int userId)
        {
            // Rule: a doctor must have a name.
            if (string.IsNullOrWhiteSpace(doctor.Name))
                throw new ArgumentException("Doctor name is required");

            // The server decides these - never the client.
            doctor.UserId = userId;
            doctor.CreatedAt = DateTime.UtcNow;

            return _repository.Add(doctor);
        }

        public Doctor? Update(int id, Doctor doctor, int userId)
        {
            var existing = _repository.GetById(id);

            if (existing == null || existing.UserId != userId)
                return null;

            if (string.IsNullOrWhiteSpace(doctor.Name))
                throw new ArgumentException("Doctor name is required");

            doctor.Id = id;
            return _repository.Update(doctor);
        }

        public bool Delete(int id, int userId)
        {
            var existing = _repository.GetById(id);

            if (existing == null || existing.UserId != userId)
                return false;

            return _repository.Delete(id);
        }
    }
}