using Melio.DAL.Entities;

namespace Melio.BLL.Services
{
    /// <summary>
    /// Business rules for doctors.
    /// Every method receives the current user's id so it can enforce ownership.
    /// </summary>
    public interface IDoctorService
    {
        List<Doctor> GetAll(int userId);
        Doctor? GetById(int id, int userId);
        Doctor Create(Doctor doctor, int userId);
        Doctor? Update(int id, Doctor doctor, int userId);
        bool Delete(int id, int userId);
    }
}