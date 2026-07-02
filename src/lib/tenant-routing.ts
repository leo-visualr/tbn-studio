import { ORGANIZATIONS, type Organization } from "@/lib/data";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0"]);

export function getTenantHostParts(host: string) {
  const hostname = host.split(":")[0]?.toLowerCase() ?? "";
  const labels = hostname.split(".").filter(Boolean);

  return {
    hostname,
    subdomain: LOCAL_HOSTS.has(hostname) ? undefined : labels[0],
  };
}

export function getOrganizationByHost(host: string): Organization | undefined {
  const { hostname, subdomain } = getTenantHostParts(host);

  return ORGANIZATIONS.find((organization) => {
    return (
      organization.primaryDomain === hostname ||
      organization.customDomain === hostname ||
      organization.subdomain === subdomain
    );
  });
}

export function getTenantRedirectPath(host: string, pathname = "/") {
  const organization = getOrganizationByHost(host);
  return organization ? pathname : "/login";
}
