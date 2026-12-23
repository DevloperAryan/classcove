"use client";

import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface FormControlA11yProps {
  id: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  disabled?: boolean;
}

export interface FormFieldProps {
  id?: string;
  label: React.ReactNode;
  required?: boolean;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  children:
    | React.ReactNode
    | ((controlProps: FormControlA11yProps) => React.ReactNode);
}

/**
 * Wraps form controls with an accessible label, optional hint text, and validation error text.
 */
export function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  disabled = false,
  className,
  children,
}: FormFieldProps) {
  const generatedId = React.useId();
  const controlId = id ?? generatedId;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  const controlProps: FormControlA11yProps = {
    id: controlId,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    disabled,
  };

  return (
    <div
      data-slot="form-field"
      data-disabled={disabled ? "true" : undefined}
      className={cn("group flex flex-col gap-1.5", className)}
    >
      <Label htmlFor={controlId} className="gap-1">
        <span>{label}</span>
        {required && (
          <span aria-hidden="true" className="text-status-unpaid">
            *
          </span>
        )}
      </Label>

      {typeof children === "function" ? children(controlProps) : children}

      {hint && !error && (
        <p id={hintId} className="text-label-sm text-on-surface-muted">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-label-sm font-medium text-status-unpaid"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export interface FormInputProps
  extends Omit<React.ComponentProps<typeof Input>, "id"> {
  id?: string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  containerClassName?: string;
}

/**
 * Labelled single-line text input with hint and error display.
 */
export function FormInput({
  id,
  label,
  required,
  hint,
  error,
  disabled,
  containerClassName,
  className,
  ...props
}: FormInputProps) {
  return (
    <FormField
      id={id}
      label={label}
      required={required}
      hint={hint}
      error={error}
      disabled={disabled}
      className={containerClassName}
    >
      {(controlProps) => (
        <Input
          {...controlProps}
          required={required}
          className={className}
          {...props}
        />
      )}
    </FormField>
  );
}

export interface FormTextareaProps
  extends Omit<React.ComponentProps<typeof Textarea>, "id"> {
  id?: string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  containerClassName?: string;
}

/**
 * Labelled multi-line textarea with hint and error display.
 */
export function FormTextarea({
  id,
  label,
  required,
  hint,
  error,
  disabled,
  containerClassName,
  className,
  ...props
}: FormTextareaProps) {
  return (
    <FormField
      id={id}
      label={label}
      required={required}
      hint={hint}
      error={error}
      disabled={disabled}
      className={containerClassName}
    >
      {(controlProps) => (
        <Textarea
          {...controlProps}
          required={required}
          className={className}
          {...props}
        />
      )}
    </FormField>
  );
}

export interface FormSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FormSelectProps {
  id?: string;
  name?: string;
  label: React.ReactNode;
  options: readonly FormSelectOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  required?: boolean;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
}

/**
 * Labelled select field with option items, placeholder, hint, and error display.
 */
export function FormSelect({
  id,
  name,
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select an option",
  required = false,
  hint,
  error,
  disabled = false,
  className,
  triggerClassName,
}: FormSelectProps) {
  return (
    <FormField
      id={id}
      label={label}
      required={required}
      hint={hint}
      error={error}
      disabled={disabled}
      className={className}
    >
      {(controlProps) => (
        <Select
          name={name}
          items={options}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          required={required}
          onValueChange={(nextValue) =>
            onValueChange?.(nextValue as string | null)
          }
        >
          <SelectTrigger
            id={controlProps.id}
            aria-invalid={controlProps["aria-invalid"]}
            aria-describedby={controlProps["aria-describedby"]}
            className={triggerClassName}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </FormField>
  );
}

export interface FormCheckboxProps {
  id?: string;
  name?: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  required?: boolean;
  error?: React.ReactNode;
  className?: string;
}

/**
 * Accessible checkbox row with a >=44px touch target, optional description, and error text.
 */
export function FormCheckbox({
  id,
  name,
  label,
  description,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled = false,
  required = false,
  error,
  className,
}: FormCheckboxProps) {
  const generatedId = React.useId();
  const controlId = id ?? generatedId;
  const descriptionId = description ? `${controlId}-desc` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy =
    [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div
        className={cn(
          "flex min-h-11 items-start gap-3 rounded-md border border-outline/70 bg-surface px-3.5 py-2.5 shadow-card transition-colors duration-[var(--duration-state-change)]",
          disabled && "opacity-60",
          error && "border-status-unpaid"
        )}
      >
        <div className="pt-0.5">
          <Checkbox
            id={controlId}
            name={name}
            checked={checked}
            defaultChecked={defaultChecked}
            onCheckedChange={(next) => onCheckedChange?.(next)}
            disabled={disabled}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Label
            htmlFor={controlId}
            className="cursor-pointer leading-snug text-body-md font-semibold text-on-surface"
          >
            {label}
          </Label>
          {description && (
            <p
              id={descriptionId}
              className="text-label-sm text-on-surface-muted"
            >
              {description}
            </p>
          )}
        </div>
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-label-sm font-medium text-status-unpaid"
        >
          {error}
        </p>
      )}
    </div>
  );
}
