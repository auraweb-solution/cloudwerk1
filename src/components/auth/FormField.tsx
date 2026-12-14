import { type InputHTMLAttributes } from 'react';

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

export function FormField({ label, hint, id, ...props }: FormFieldProps) {
  return (
    <label data-ev-id="ev_0f56e65d47" htmlFor={id} className="flex flex-col gap-1.5">
			<span data-ev-id="ev_49a704b4e7" className="text-sm font-medium text-[#07131a]">{label}</span>
			<input data-ev-id="ev_42a344796e"
      id={id}
      {...props}
      className="h-11 rounded-md border border-input bg-white px-3.5 text-[15px] text-[#07131a] outline-none transition placeholder:text-muted-foreground/70 focus:border-ring focus:ring-4 focus:ring-ring/15" />
      
			{hint ? <span data-ev-id="ev_0ccfe5cd3d" className="text-xs text-muted-foreground">{hint}</span> : null}
		</label>);

}