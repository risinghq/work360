import { type JSX } from "@solidjs/web";
import { For, Show } from "solid-js";

import Moneybag from "~/components/icons/moneybag";
import Package from "~/components/icons/package";
import { Button } from "~/components/ui/input/button";
import { Radio, RadioGroup } from "~/components/ui/input/radio";
import { TextInput } from "~/components/ui/input/text-input";
import { Toggle } from "~/components/ui/input/toggle";
import { BankPicker } from "~/components/ui/pickers/bank-picker";
import { ACCOUNT_TYPE_KINDS } from "~/contracts/workflow/vocabulary";
import {
  FieldInputValue,
  FieldRow,
  FieldTable,
} from "~/features/widgets/field-table";
import {
  WidgetCardActions,
  WidgetCard,
  WidgetCardContent,
  WidgetCardHeader,
  WidgetCardTitle,
} from "~/features/widgets/widget-card";

import type { AccountsFormState } from "../model/accounts-form-state";

import styles from "./accounts-props.form.module.css";

function FormFieldRow(props: {
  label: string;
  icon: (props: { size?: number }) => JSX.Element;
  children: JSX.Element;
}) {
  return (
    <FieldRow label={props.label} icon={props.icon}>
      <FieldInputValue>{props.children}</FieldInputValue>
    </FieldRow>
  );
}

function BankPickerRow(props: {
  label: string;
  value: string;
  open: boolean;
  onToggle: () => void;
  onSelect: (bank: string) => void;
  onClose: () => void;
}) {
  return (
    <FormFieldRow label={props.label} icon={Moneybag}>
      <button
        type="button"
        class={styles.pickerTrigger}
        onClick={props.onToggle}
      >
        {props.value || "Seleccionar"}
      </button>
      <Show when={props.open}>
        <BankPicker onSelect={props.onSelect} onClose={props.onClose} />
      </Show>
    </FormFieldRow>
  );
}

export function AccountsForm(props: {
  venueName: string;
  form: AccountsFormState;
  submitting: boolean;
  errorMessage: string | null;
  onSubmit: (event: SubmitEvent) => void;
}) {
  return (
    <WidgetCard>
      <WidgetCardHeader>
        <WidgetCardTitle text={`Cuentas: ${props.venueName}`} />
      </WidgetCardHeader>
      <WidgetCardContent>
        <form onSubmit={props.onSubmit}>
          <FieldTable>
            <BankPickerRow
              label="Banco SOLES"
              value={props.form.bancoSoles()}
              open={props.form.showBancoSolesPicker()}
              onToggle={() =>
                props.form.setShowBancoSolesPicker(
                  !props.form.showBancoSolesPicker(),
                )
              }
              onSelect={props.form.setBancoSoles}
              onClose={() => props.form.setShowBancoSolesPicker(false)}
            />

            <FormFieldRow label="Tipo cuenta SOLES" icon={Package}>
              <RadioGroup>
                <For each={ACCOUNT_TYPE_KINDS}>
                  {(kind) => (
                    <Radio
                      name="tipoCuentaSoles"
                      label={kind}
                      checked={props.form.tipoCuentaSoles() === kind}
                      onChange={() => props.form.setTipoCuentaSoles(kind)}
                    />
                  )}
                </For>
              </RadioGroup>
            </FormFieldRow>

            <FormFieldRow label="Nro cuenta SOLES" icon={Package}>
              <TextInput
                sizeVariant="sm"
                value={props.form.nroCuentaSoles()}
                onChange={props.form.setNroCuentaSoles}
                required
              />
            </FormFieldRow>

            <Show when={props.form.requiresCciSoles()}>
              <FormFieldRow label="CCI SOLES" icon={Package}>
                <TextInput
                  sizeVariant="sm"
                  value={props.form.cciSoles()}
                  onChange={props.form.setCciSoles}
                  required={props.form.requiresCciSoles()}
                />
              </FormFieldRow>
            </Show>

            <FormFieldRow label="Cuenta en dólares" icon={Moneybag}>
              <Toggle
                ariaLabel="Cuenta en dólares"
                value={props.form.usarDolares()}
                onChange={(checked) => {
                  props.form.setUsarDolares(checked);
                  if (!checked) {
                    props.form.setSettlementCurrency("PEN");
                  }
                }}
              />
            </FormFieldRow>

            <Show when={props.form.usarDolares()}>
              <BankPickerRow
                label="Banco USD"
                value={props.form.bancoDolares()}
                open={props.form.showBancoDolaresPicker()}
                onToggle={() =>
                  props.form.setShowBancoDolaresPicker(
                    !props.form.showBancoDolaresPicker(),
                  )
                }
                onSelect={props.form.setBancoDolares}
                onClose={() => props.form.setShowBancoDolaresPicker(false)}
              />

              <FormFieldRow label="Tipo cuenta USD" icon={Package}>
                <RadioGroup>
                  <For each={ACCOUNT_TYPE_KINDS}>
                    {(kind) => (
                      <Radio
                        name="tipoCuentaDolares"
                        label={kind}
                        checked={props.form.tipoCuentaDolares() === kind}
                        onChange={() => props.form.setTipoCuentaDolares(kind)}
                      />
                    )}
                  </For>
                </RadioGroup>
              </FormFieldRow>

              <FormFieldRow label="Nro cuenta USD" icon={Package}>
                <TextInput
                  sizeVariant="sm"
                  value={props.form.nroCuentaDolares()}
                  onChange={props.form.setNroCuentaDolares}
                  required={props.form.usarDolares()}
                />
              </FormFieldRow>

              <Show when={props.form.requiresCciDolares()}>
                <FormFieldRow label="CCI USD" icon={Package}>
                  <TextInput
                    sizeVariant="sm"
                    value={props.form.cciDolares()}
                    onChange={props.form.setCciDolares}
                    required={props.form.requiresCciDolares()}
                  />
                </FormFieldRow>
              </Show>
            </Show>

            <FormFieldRow label="Cuenta de abono" icon={Moneybag}>
              <RadioGroup>
                <Radio
                  name="settlementCurrency"
                  label="SOLES"
                  checked={props.form.settlementCurrency() === "PEN"}
                  onChange={() => props.form.setSettlementCurrency("PEN")}
                />
                <Show when={props.form.usarDolares()}>
                  <Radio
                    name="settlementCurrency"
                    label="USD"
                    checked={props.form.settlementCurrency() === "USD"}
                    onChange={() => props.form.setSettlementCurrency("USD")}
                  />
                </Show>
              </RadioGroup>
            </FormFieldRow>
          </FieldTable>

          <Show when={props.errorMessage}>
            {(message) => <p class={styles.error}>{message()}</p>}
          </Show>

          <WidgetCardActions>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={props.submitting}
            >
              Guardar cuentas
            </Button>
          </WidgetCardActions>
        </form>
      </WidgetCardContent>
    </WidgetCard>
  );
}
