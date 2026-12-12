// PRV-09: three signed-in devices per account, with generic names. "this" is the browser in use.

export type Device = { id: string; name: string; kind: string; city: string; lastActive: string; current?: boolean };

const ago = (now: Date, hours: number) => new Date(now.getTime() - hours * 36e5).toISOString();

export function seedDevices(now: Date, city: string): Device[] {
  return [
    { id: "dev-this", name: "This browser", kind: "Web app", city, lastActive: now.toISOString(), current: true },
    { id: "dev-laptop", name: "Work laptop", kind: "Desktop app", city, lastActive: ago(now, 5) },
    { id: "dev-phone", name: "Phone", kind: "Mobile browser", city: city === "Dhaka" ? "Chattogram" : "Hamburg", lastActive: ago(now, 52) },
  ];
}
