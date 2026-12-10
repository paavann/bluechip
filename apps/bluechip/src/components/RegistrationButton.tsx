import { createContext, useContext } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";

export const RegistrationContext = createContext<(() => void) | null>(null);

export function RegistrationButton(props: ButtonProps) {
  const open = useContext(RegistrationContext);
  return <Button {...props} type="button" onClick={open ?? undefined} className={`${props.className ?? ""} h-auto whitespace-normal`} />;
}