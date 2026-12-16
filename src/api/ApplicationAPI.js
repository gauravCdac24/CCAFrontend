import axios from "axios";
import store from "../store";
import AuthService from "../service/AuthService/AuthService";
import { setCredentials, clearCredentials } from "../store/Auth/Reducer";
import showAlert from "../components/global/common/MessageBox/AlertService";
import { encrypt } from "../components/global/util/EncryptDecrypt";
import { getAnnualAuditScheduleId } from "../components/global/util/annualAuditSchedule";
import { getRenewalIntentAppId } from "../components/global/util/renewalIntentApp";
import { getRequestHeaders } from "../components/global/util/requestHeaders";

const API = axios.create({
  baseURL: "/api",
});

API.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const jwtToken = state.jwtAuthentication.jwt;

    if (jwtToken) {
      config.headers["Authorization"] = "Bearer " + jwtToken;
    }

    const requestHeaders = getRequestHeaders();
    if (requestHeaders) {
      Object.assign(config.headers, requestHeaders);
      return config;
    }

    const auditScheduleId = getAnnualAuditScheduleId();
    if (auditScheduleId) {
      config.headers["X-Annual-Audit-Schedule-Id"] = encrypt(String(auditScheduleId));
    }

    const renewalIntentAppId = getRenewalIntentAppId();
    if (renewalIntentAppId) {
      config.headers["X-Renewal-Intent-App-Id"] = encrypt(String(renewalIntentAppId));
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
  // withRequestHeaders relies on the headers being read while the request is started.
  { synchronous: true }
);

let sessionAlertShown = false;

const redirectToLogin = () => {
  store.dispatch(clearCredentials());
  window.location.replace("/login");
};

const showSessionExpired = () => {
  if (sessionAlertShown) {
    return;
  }
  sessionAlertShown = true;
  showAlert({
    messageTitle: "Session Expired",
    messageContent:
      "Your session has expired. Please login again to continue working.",
    confirmText: "Ok",
    onConfirm: () => {
      redirectToLogin();
    },
    enableHeaderCloseBtn: false,
    disableOutsideKeyDown: true,
  });
};

API.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config || {};
    const requestUrl = originalRequest.url || "";
    const isRefreshRequest = requestUrl.includes("/refreshtoken");

    if (error.response && error.response.status === 401 && !originalRequest.publicRequest) {
      if (isRefreshRequest) {
        showSessionExpired();
        return Promise.reject(error);
      }

      if (!originalRequest._retry) {
        originalRequest._retry = true;
        const refreshToken = store.getState().jwtAuthentication.refreshToken;

        if (refreshToken) {
          try {
            const response = await AuthService.getNewToken({ refreshToken });
            const user = store.getState().jwtAuthentication;

            store.dispatch(setCredentials({
              name: user.name,
              username: user.username,
              refreshToken: response.data.refreshToken,
              roles: user.roles,
              jwt: response.data.accessToken,
              currentRole: user.currentRole,
              rolePath: user.rolePath,
              homePath: user.homePath,
              roleName: user.roleName,
            }));

            originalRequest.headers["Authorization"] =
              "Bearer " + response.data.accessToken;

            return API(originalRequest);
          } catch (refreshError) {
            showSessionExpired();
            return Promise.reject(refreshError);
          }
        }

        showSessionExpired();
      }
    }

    return Promise.reject(error);
  }
);

export default API;
