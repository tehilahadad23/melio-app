using Melio.BLL.Services;
using Melio.DAL.Entities;
using Microsoft.AspNetCore.Mvc;

namespace Melio.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DoctorsController : ControllerBase
    {
        private readonly IDoctorService _service;

        public DoctorsController(IDoctorService service)
        {
            _service = service;
        }

        // Temporary: until JWT is added, the user id comes from a query parameter.
        // It will later be taken from the authenticated token.

        // GET: api/doctors?userId=1
        [HttpGet]
        public ActionResult<List<Doctor>> GetAll([FromQuery] int userId)
        {
            var doctors = _service.GetAll(userId);
            return Ok(doctors);
        }

        // GET: api/doctors/5?userId=1
        [HttpGet("{id}")]
        public ActionResult<Doctor> GetById(int id, [FromQuery] int userId)
        {
            var doctor = _service.GetById(id, userId);

            if (doctor == null)
                return NotFound();

            return Ok(doctor);
        }

        // POST: api/doctors?userId=1
        [HttpPost]
        public ActionResult<Doctor> Create([FromBody] Doctor doctor, [FromQuery] int userId)
        {
            var created = _service.Create(doctor, userId);
            return Ok(created);
        }

        // PUT: api/doctors/5?userId=1
        [HttpPut("{id}")]
        public ActionResult<Doctor> Update(int id, [FromBody] Doctor doctor, [FromQuery] int userId)
        {
            var updated = _service.Update(id, doctor, userId);

            if (updated == null)
                return NotFound();

            return Ok(updated);
        }

        // DELETE: api/doctors/5?userId=1
        [HttpDelete("{id}")]
        public ActionResult Delete(int id, [FromQuery] int userId)
        {
            var deleted = _service.Delete(id, userId);

            if (!deleted)
                return NotFound();

            return NoContent();
        }
    }
}