"use client";

import { useActionState } from "react";
import { createAlternative, recordAlternativeEvent, recordAlternativeValuation, createRetirementAccount, recordRetirementEvent, recordRetirementBalance } from "./actions";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { AlternativeInvestmentRow, RetirementAccountRow } from "./data";

export function AlternativeForm({portfolioId}:{portfolioId:string}){
  const [state,submit]=useActionState(createAlternative,{});
  return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/>
    <h2 className="text-xl font-semibold">Add alternative investment</h2><div className="grid gap-4 sm:grid-cols-2">
      <label>Type<select name="kind"><option value="aif">AIF</option><option value="private_equity">Private equity</option><option value="venture_debt">Venture debt</option><option value="asset_backed">Asset-backed</option><option value="unlisted">Unlisted</option><option value="other">Other</option></select></label>
      <label>Name<input name="name" required maxLength={160}/></label><label>Issuer / manager<input name="issuer" required maxLength={160}/></label>
      <label>Original currency<input name="currency" defaultValue="INR" pattern="[A-Z]{3}" required/></label>
      <label>Committed capital<input name="commitment" defaultValue="0" inputMode="decimal" required/></label>
      <label>Source / statement<input name="source" required maxLength={120}/></label>
    </div><FormFeedback state={state}/><SubmitButton>Add/reconcile alternative</SubmitButton></form>;
}

export function AlternativeEventForm({portfolioId,investments}:{portfolioId:string;investments:AlternativeInvestmentRow[]}){
  const [state,submit]=useActionState(recordAlternativeEvent,{});
  return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/>
    <h2 className="text-xl font-semibold">Record contribution or distribution</h2><div className="grid gap-4 sm:grid-cols-2">
      <label>Alternative<select name="investmentId" required>{investments.map((i)=><option value={i.id} key={i.id}>{i.name} / {i.currency}</option>)}</select></label>
      <label>Event<select name="kind"><option>contribution</option><option>capital_call</option><option>distribution</option><option>income</option><option>fee</option><option>transfer</option></select></label>
      <label>Date<input name="date" type="date" required max={new Date().toISOString().slice(0,10)}/></label>
      <label>External/reference ID<input name="externalId" required maxLength={160}/></label>
      <label>Amount<input name="amount" defaultValue="0" inputMode="decimal" required/></label>
      <label>Fee<input name="fee" defaultValue="0" inputMode="decimal" required/></label>
      <label>Source / statement<input name="source" required maxLength={120}/></label>
    </div><FormFeedback state={state}/><SubmitButton>Save alternative event</SubmitButton></form>;
}

export function AlternativeValuationForm({portfolioId,investments}:{portfolioId:string;investments:AlternativeInvestmentRow[]}){
  const [state,submit]=useActionState(recordAlternativeValuation,{});
  return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/>
    <h2 className="text-xl font-semibold">Append alternative valuation</h2><div className="grid gap-4 sm:grid-cols-2">
      <label>Alternative<select name="investmentId" required>{investments.map((i)=><option value={i.id} key={i.id}>{i.name}</option>)}</select></label>
      <label>Effective date<input name="date" type="date" required max={new Date().toISOString().slice(0,10)}/></label>
      <label>Fair value<input name="amount" inputMode="decimal" required/></label>
      <label>Evidence / source<input name="source" required maxLength={160}/></label>
    </div><FormFeedback state={state}/><SubmitButton>Save valuation</SubmitButton></form>;
}

export function RetirementForm({portfolioId}:{portfolioId:string}){
  const [state,submit]=useActionState(createRetirementAccount,{});
  return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/>
    <h2 className="text-xl font-semibold">Add retirement account</h2><div className="grid gap-4 sm:grid-cols-2">
      <label>Type<select name="kind"><option value="epf">EPF</option><option value="nps">NPS</option><option value="ppf">PPF</option><option value="other">Other retirement</option></select></label>
      <label>Name<input name="name" required maxLength={160}/></label><label>UAN/PRAN/PPF/account identifier<input name="accountIdentifier" required maxLength={160}/></label>
      <label>Institution<input name="institution" required maxLength={160}/></label><label>Source<input name="source" required maxLength={120}/></label>
      <label>Opening date (optional)<input name="openedOn" type="date" max={new Date().toISOString().slice(0,10)}/></label>
    </div><p className="text-xs text-muted-foreground">Never enter passwords, OTPs or PINs. Add official statement/passbook values manually.</p>
    <FormFeedback state={state}/><SubmitButton>Add/reconcile retirement account</SubmitButton></form>;
}

export function RetirementEventForm({portfolioId,accounts}:{portfolioId:string;accounts:RetirementAccountRow[]}){
  const [state,submit]=useActionState(recordRetirementEvent,{});
  return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/>
    <h2 className="text-xl font-semibold">Record retirement contribution or distribution</h2><div className="grid gap-4 sm:grid-cols-2">
      <label>Account<select name="accountId" required>{accounts.map((a)=><option value={a.id} key={a.id}>{a.name} / {a.kind}</option>)}</select></label>
      <label>Event<select name="kind"><option>employee_contribution</option><option>employer_contribution</option><option>government_contribution</option><option>interest</option><option>withdrawal</option><option>maturity</option><option>other_contribution</option><option>other_distribution</option></select></label>
      <label>Date<input name="date" type="date" required max={new Date().toISOString().slice(0,10)}/></label>
      <label>External/reference ID<input name="externalId" required maxLength={160}/></label>
      <label>Amount<input name="amount" defaultValue="0" inputMode="decimal" required/></label>
      <label>Fee<input name="fee" defaultValue="0" inputMode="decimal" required/></label>
      <label>Source<input name="source" required maxLength={120}/></label>
    </div><FormFeedback state={state}/><SubmitButton>Save retirement event</SubmitButton></form>;
}

export function RetirementBalanceForm({portfolioId,accounts}:{portfolioId:string;accounts:RetirementAccountRow[]}){
  const [state,submit]=useActionState(recordRetirementBalance,{});
  return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/>
    <h2 className="text-xl font-semibold">Append retirement balance</h2><div className="grid gap-4 sm:grid-cols-2">
      <label>Account<select name="accountId" required>{accounts.map((a)=><option value={a.id} key={a.id}>{a.name}</option>)}</select></label>
      <label>Effective date<input name="date" type="date" required max={new Date().toISOString().slice(0,10)}/></label>
      <label>Balance<input name="amount" inputMode="decimal" required/></label>
      <label>Statement/source<input name="source" required maxLength={160}/></label>
    </div><FormFeedback state={state}/><SubmitButton>Save retirement balance</SubmitButton></form>;
}
