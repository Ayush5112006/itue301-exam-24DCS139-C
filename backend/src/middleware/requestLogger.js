export default function requestLogger(request, response, next) {
  const startedAt = Date.now();
  response.on("finish", () => {
    console.log(`${new Date().toISOString()} ${request.method} ${request.originalUrl} ${response.statusCode} ${Date.now() - startedAt}ms`);
  });
  next();
}
