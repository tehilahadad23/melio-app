namespace Melio.BLL.Exceptions
{
    /// <summary>
    /// Thrown when a requested resource does not exist,
    /// or exists but does not belong to the current user.
    /// Translated to HTTP 404 by ErrorHandlingMiddleware.
    /// </summary>
    public class NotFoundException : Exception
    {
        public NotFoundException(string message) : base(message)
        {
        }
    }
}