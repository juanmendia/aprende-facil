import { JURISDICTIONS } from "@/lib/jurisdictions";

export function JurisdictionOptions() {
  return (
    <>
      {JURISDICTIONS.map((item) => (
        <option key={item.id} value={item.id}>
          {item.name}
        </option>
      ))}
    </>
  );
}
