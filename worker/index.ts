import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

// Previously shared links now lead to the corresponding commission.
const legacy = new Map([
  ["/guides/brand-design-brief", "/services/brand-identity"],
  ["/guides/packaging-design-checklist", "/services/packaging-design"],
  ["/guides/social-media-product-launch", "/services/social-media-design"],
  ["/es/guias/brief-de-marca", "/es/servicios/identidad-visual"],
  [
    "/es/guias/antes-de-imprimir-etiquetas",
    "/es/servicios/diseno-de-packaging",
  ],
  [
    "/es/guias/lanzamiento-en-redes-sociales",
    "/es/servicios/diseno-para-redes-sociales",
  ],
]);

const worker = {
  fetch(
    request: Request,
    env: Cloudflare.Env,
    ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>,
  ) {
    if (request.method === "GET" || request.method === "HEAD") {
      const url = new URL(request.url);
      const to = legacy.get(url.pathname.replace(/\/$/, ""));
      if (to) {
        url.pathname = to;
        return Response.redirect(url.toString(), 308);
      }
      const lang = /^\/es(?:\/|$)/.test(url.pathname) ? "es" : "en";
      request = new Request(request);
      request.headers.set("x-portfolio-language", lang);
    }
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt)
            return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return {
              status: "request_context_expired",
              message: "This request has expired. Please try again.",
            };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    return runWithConnectorBinding(binding, () =>
      handler.fetch(request, env, ctx),
    );
  },
};

export default worker;
