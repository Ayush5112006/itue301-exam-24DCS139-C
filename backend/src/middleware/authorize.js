import HttpError from "../utils/httpError.js";

export default function authorize(...roles) {
  return function checkRole(request, _response, next) {
    if (!request.user || !roles.includes(request.user.role)) {
      return next(new HttpError(403, "You are not authorized to perform this action"));
    }
    return next();
  };
}
