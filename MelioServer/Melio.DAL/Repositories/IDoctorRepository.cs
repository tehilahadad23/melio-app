using Melio.DAL.Entities;

namespace Melio.DAL.Repositories
{
    /// <summary>
    /// Defines what the doctor repository can do, without saying how.
    /// The API and BLL depend on this interface, not on the implementation.
    /// </summary>
    public interface IDoctorRepository
    {
        List<Doctor> GetAllByUser(int userId);
        Doctor? GetById(int id);
        Doctor Add(Doctor doctor);
        Doctor? Update(Doctor doctor);
        bool Delete(int id);
    }
}