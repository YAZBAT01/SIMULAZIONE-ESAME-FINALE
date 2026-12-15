// Specifica OpenAPI 3 dell'API, mostrata da Swagger UI su /api-docs.
const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema: object) => ({ "application/json": { schema } });
const body = (schema: object, required = true) => ({
  required,
  content: json(schema),
});
const errorResponse = (description: string) => ({
  description,
  content: json(ref("Error")),
});
const idParam = {
  name: "id",
  in: "path",
  required: true,
  description: "ID MongoDB del documento",
  schema: { type: "string" },
};
const secured = [{ bearerAuth: [] }];
const auth = { 401: errorResponse("Token mancante, non valido o scaduto") };
const academyOnly = {
  ...auth,
  403: errorResponse("Operazione riservata al referente Academy"),
};

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Academy Aziendale API",
    version: "1.0.0",
    description:
      'Per le rotte protette: fai **POST /auth/login**, copia il `token` della risposta, premi **Authorize** e incollalo (senza scrivere "Bearer").',
  },
  servers: [{ url: "/api" }],
  tags: [
    { name: "Auth" },
    { name: "Corsi" },
    { name: "Dipendenti" },
    { name: "Assegnazioni" },
    { name: "Report" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      Error: {
        type: "object",
        properties: {
          message: { type: "string" },
          code: { type: "string", example: "EMAIL_NOT_VERIFIED" },
        },
      },
      Message: { type: "object", properties: { message: { type: "string" } } },
      User: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          email: { type: "string" },
          role: { type: "string", enum: ["ACADEMY", "EMPLOYEE"] },
          department: { type: "string" },
          emailVerified: { type: "boolean" },
        },
      },
      RegisterInput: {
        type: "object",
        required: ["name", "email", "password"],
        properties: {
          name: { type: "string", example: "Mario Rossi" },
          email: { type: "string", example: "mario.rossi@azienda.it" },
          password: { type: "string", minLength: 8, example: "Password123!" },
          department: { type: "string", example: "IT" },
        },
      },
      LoginInput: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", example: "academy@azienda.it" },
          password: { type: "string", example: "Academy123!" },
        },
      },
      LoginResult: {
        type: "object",
        properties: { token: { type: "string" }, user: ref("User") },
      },
      Course: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          category: { type: "string" },
          durationHours: { type: "number" },
          mandatory: { type: "boolean" },
          active: { type: "boolean" },
        },
      },
      CourseInput: {
        type: "object",
        required: ["title", "description", "category", "durationHours"],
        properties: {
          title: { type: "string", example: "Excel avanzato" },
          description: {
            type: "string",
            example: "Formule, tabelle pivot e grafici.",
          },
          category: { type: "string", example: "Digitale" },
          durationHours: { type: "number", example: 5 },
          mandatory: { type: "boolean", default: false },
          active: { type: "boolean", default: true },
        },
      },
      Assignment: {
        type: "object",
        properties: {
          id: { type: "string" },
          courseId: { type: "string" },
          employeeId: { type: "string" },
          assignedAt: { type: "string", example: "2026-12-15" },
          dueDate: { type: "string", example: "2027-01-31" },
          status: {
            type: "string",
            enum: ["ASSEGNATO", "COMPLETATO", "SCADUTO", "ANNULLATO"],
          },
          completedAt: { type: "string" },
          course: ref("Course"),
          employee: ref("User"),
        },
      },
      AssignmentInput: {
        type: "object",
        required: ["courseId", "employeeId", "dueDate"],
        properties: {
          courseId: { type: "string" },
          employeeId: { type: "string" },
          dueDate: { type: "string", format: "date", example: "2027-01-31" },
        },
      },
      Report: {
        type: "object",
        properties: {
          total: { type: "integer" },
          completed: { type: "integer" },
          pending: { type: "integer" },
          overdue: { type: "integer" },
          byCategory: {
            type: "array",
            items: {
              type: "object",
              properties: {
                category: { type: "string" },
                total: { type: "integer" },
                completed: { type: "integer" },
                percentage: { type: "integer" },
              },
            },
          },
          byMonth: {
            type: "array",
            items: {
              type: "object",
              properties: {
                month: { type: "string", example: "2026-12" },
                completed: { type: "integer" },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Registra un dipendente e invia l’email di conferma",
        requestBody: body(ref("RegisterInput")),
        responses: {
          201: {
            description: "Registrazione ricevuta",
            content: json({
              type: "object",
              properties: {
                message: { type: "string" },
                email: { type: "string" },
              },
            }),
          },
          400: errorResponse("Dati non validi"),
          409: errorResponse(
            "Email già registrata (code EMAIL_NOT_VERIFIED se in attesa di conferma)",
          ),
          502: errorResponse("Invio email non riuscito"),
        },
      },
    },
    "/auth/verify-email": {
      post: {
        tags: ["Auth"],
        summary: "Conferma l’email con il token ricevuto",
        requestBody: body({
          type: "object",
          required: ["token"],
          properties: { token: { type: "string" } },
        }),
        responses: {
          200: {
            description: "Email confermata",
            content: json(ref("Message")),
          },
          400: errorResponse("Token non valido o scaduto"),
        },
      },
    },
    "/auth/resend-verification": {
      post: {
        tags: ["Auth"],
        summary: "Reinvia il link di conferma (max 1 al minuto)",
        requestBody: body({
          type: "object",
          required: ["email"],
          properties: { email: { type: "string" } },
        }),
        responses: {
          200: {
            description: "Risposta generica",
            content: json(ref("Message")),
          },
          502: errorResponse("Invio email non riuscito"),
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login: restituisce il token JWT",
        requestBody: body(ref("LoginInput")),
        responses: {
          200: {
            description: "Accesso riuscito",
            content: json(ref("LoginResult")),
          },
          401: errorResponse("Credenziali errate"),
          403: errorResponse("Email non confermata (code EMAIL_NOT_VERIFIED)"),
        },
      },
    },
    "/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Logout",
        security: secured,
        responses: { 204: { description: "OK" }, ...auth },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Utente corrente",
        security: secured,
        responses: {
          200: { description: "Utente", content: json(ref("User")) },
          ...auth,
        },
      },
    },
    "/courses": {
      get: {
        tags: ["Corsi"],
        summary: "Elenco corsi",
        security: secured,
        responses: {
          200: {
            description: "Corsi",
            content: json({ type: "array", items: ref("Course") }),
          },
          ...auth,
        },
      },
      post: {
        tags: ["Corsi"],
        summary: "Crea un corso (Academy)",
        security: secured,
        requestBody: body(ref("CourseInput")),
        responses: {
          201: { description: "Creato", content: json(ref("Course")) },
          400: errorResponse("Dati non validi"),
          ...academyOnly,
        },
      },
    },
    "/courses/{id}": {
      put: {
        tags: ["Corsi"],
        summary: "Modifica un corso (Academy)",
        security: secured,
        parameters: [idParam],
        requestBody: body(ref("CourseInput")),
        responses: {
          200: { description: "Aggiornato", content: json(ref("Course")) },
          400: errorResponse("Dati non validi"),
          404: errorResponse("Corso non trovato"),
          ...academyOnly,
        },
      },
      delete: {
        tags: ["Corsi"],
        summary: "Elimina un corso senza assegnazioni (Academy)",
        security: secured,
        parameters: [idParam],
        responses: {
          204: { description: "Eliminato" },
          409: errorResponse("Il corso ha assegnazioni collegate"),
          ...academyOnly,
        },
      },
    },
    "/employees": {
      get: {
        tags: ["Dipendenti"],
        summary: "Elenco dipendenti (Academy)",
        security: secured,
        responses: {
          200: {
            description: "Dipendenti",
            content: json({ type: "array", items: ref("User") }),
          },
          ...academyOnly,
        },
      },
      post: {
        tags: ["Dipendenti"],
        summary: "Crea un dipendente già confermato (Academy)",
        security: secured,
        requestBody: body(ref("RegisterInput")),
        responses: {
          201: { description: "Creato", content: json(ref("User")) },
          400: errorResponse("Dati non validi"),
          409: errorResponse("Email già registrata"),
          ...academyOnly,
        },
      },
    },
    "/assignments": {
      get: {
        tags: ["Assegnazioni"],
        summary: "Elenco assegnazioni (il dipendente vede solo le proprie)",
        security: secured,
        parameters: [
          {
            name: "status",
            in: "query",
            schema: {
              type: "string",
              enum: ["ASSEGNATO", "COMPLETATO", "SCADUTO", "ANNULLATO"],
            },
          },
          { name: "category", in: "query", schema: { type: "string" } },
          { name: "courseId", in: "query", schema: { type: "string" } },
          {
            name: "employeeId",
            in: "query",
            description: "Solo per Academy",
            schema: { type: "string" },
          },
        ],
        responses: {
          200: {
            description: "Assegnazioni",
            content: json({ type: "array", items: ref("Assignment") }),
          },
          ...auth,
        },
      },
      post: {
        tags: ["Assegnazioni"],
        summary: "Assegna un corso a un dipendente (Academy)",
        security: secured,
        requestBody: body(ref("AssignmentInput")),
        responses: {
          201: { description: "Creata", content: json(ref("Assignment")) },
          400: errorResponse("Dati non validi o corso non attivo"),
          ...academyOnly,
        },
      },
    },
    "/assignments/{id}": {
      put: {
        tags: ["Assegnazioni"],
        summary: "Modifica un’assegnazione (Academy)",
        security: secured,
        parameters: [idParam],
        requestBody: body(ref("AssignmentInput")),
        responses: {
          200: { description: "Aggiornata", content: json(ref("Assignment")) },
          400: errorResponse("Dati non validi"),
          404: errorResponse("Non trovata"),
          ...academyOnly,
        },
      },
      delete: {
        tags: ["Assegnazioni"],
        summary: "Annulla un’assegnazione (stato ANNULLATO, Academy)",
        security: secured,
        parameters: [idParam],
        responses: {
          200: { description: "Annullata", content: json(ref("Assignment")) },
          404: errorResponse("Non trovata"),
          ...academyOnly,
        },
      },
    },
    "/assignments/{id}/complete": {
      post: {
        tags: ["Assegnazioni"],
        summary: "Segna come completata (il dipendente solo le proprie)",
        security: secured,
        parameters: [idParam],
        responses: {
          200: { description: "Completata", content: json(ref("Assignment")) },
          400: errorResponse("Assegnazione annullata"),
          403: errorResponse("Non è una tua assegnazione"),
          404: errorResponse("Non trovata"),
          ...auth,
        },
      },
    },
    "/reports/summary": {
      get: {
        tags: ["Report"],
        summary: "Statistiche aggregate (Academy)",
        security: secured,
        parameters: [
          { name: "category", in: "query", schema: { type: "string" } },
          { name: "employeeId", in: "query", schema: { type: "string" } },
          {
            name: "month",
            in: "query",
            description: "Formato YYYY-MM",
            schema: { type: "string", example: "2026-12" },
          },
        ],
        responses: {
          200: { description: "Report", content: json(ref("Report")) },
          ...academyOnly,
        },
      },
    },
  },
};
