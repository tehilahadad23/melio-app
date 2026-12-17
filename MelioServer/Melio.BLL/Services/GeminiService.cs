using System.Net.Http.Json;
using System.Text.Json;

namespace Melio.BLL.Services
{
    /// <summary>
    /// Talks to the Gemini API. The API key and the prompt live only here, on the server,
    /// so the browser never sees them.
    /// </summary>
    public class GeminiService : IGeminiService
    {
        // ── 1. Constants ─────────────────────────────────────────────
        private const string Endpoint =
                        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent";

        private const string AnalyzePrompt = """
            אתה עוזר באפליקציה לניהול מסמכים רפואיים אישיים. המשתמשים הם אנשים רגילים בלי רקע רפואי,
            שרוצים להבין מה כתוב במסמך שקיבלו ולשמור אותו מסודר.

            קרא את המסמך בעיון — כולל טבלאות, כתב יד וחותמות — והבן מה הוא: סוג המסמך, התחום הרפואי,
            מי הוציא אותו ומתי.

            החזר JSON עם השדות הבאים:
            - category: אחד מ: "בדיקות מעבדה", "דימות", "תרופות", "סיכומי ביקורים", "הפניות", "אחר".
              בחר לפי מהות המסמך, לא לפי מילים בודדות שמופיעות בו.
            - subFolder: סוג המסמך הספציפי (למשל "ספירת דם", "CT ראש", "מכתב שחרור").
            - name: שם קצר וברור בעברית, 2-4 מילים.
            - date: תאריך הבדיקה או הביקור עצמו (לא תאריך ההדפסה), בפורמט YYYY-MM-DD. אם אין תאריך ברור — "".
            - summary: 2-3 משפטים: מה המסמך ומה השורה התחתונה שלו.
            - analysis: 4-6 משפטים שמסבירים את התוכן כמו לחבר חכם שלא למד רפואה.
              הסבר מונחים במקום להעתיק אותם. ציין ממצאים חריגים בעדינות ובלי להפחיד.
              אם משהו לא קריא או לא ברור — אמור זאת במקום לנחש.
              אל תאבחן ואל תמליץ על טיפול. סיים ב: "מומלץ להתייעץ עם רופא."
            - tasks: פעולות המשך שכתובות במסמך עצמו (למשל "לקבוע תור לנוירולוג").
              רק מה שמופיע במפורש — אל תמציא. אם אין — רשימה ריקה.

            אם הקובץ אינו מסמך רפואי, החזר category "אחר" והסבר בקצרה ב-summary מה הוא.
            """;

        // ── 2. Dependencies ──────────────────────────────────────────
        private readonly HttpClient _httpClient;
        private readonly GeminiSettings _settings;

        public GeminiService(HttpClient httpClient, GeminiSettings settings)
        {
            _httpClient = httpClient;
            _settings = settings;
        }

        // ── 3. The request ───────────────────────────────────────────
        public async Task<string> AnalyzeDocumentAsync(byte[] fileContent, string mimeType)
        {
            var body = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new object[]
                        {
                            new { inline_data = new { mime_type = mimeType, data = Convert.ToBase64String(fileContent) } },
                            new { text = AnalyzePrompt }
                        }
                    }
                },
                generationConfig = new { responseMimeType = "application/json" }
            };

            using var request = new HttpRequestMessage(HttpMethod.Post, Endpoint)
            {
                Content = JsonContent.Create(body)
            };
            request.Headers.Add("x-goog-api-key", _settings.ApiKey);

            using var response = await _httpClient.SendAsync(request);
            if (!response.IsSuccessStatusCode)
                throw new HttpRequestException($"Gemini returned {(int)response.StatusCode}");

            // ── 4. Reading the answer ────────────────────────────────
            using var json = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync());
            var text = json.RootElement
                .GetProperty("candidates")[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString();

            if (string.IsNullOrWhiteSpace(text))
                throw new InvalidOperationException("Empty response from Gemini");

            return text;
        }
    }
}