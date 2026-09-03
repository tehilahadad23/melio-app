namespace Melio.BLL.Exceptions
{
    /// <summary>
    /// Thrown when the request itself is invalid - missing or malformed data.
    /// Translated to HTTP 400 by ErrorHandlingMiddleware.
    /// </summary>
    public class BadRequestException : Exception
    {
        public BadRequestException(string message) : base(message)
        {
        }
    }
}