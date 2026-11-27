"use client";

import {useActionState} from "react";
import {createOtherAsset,recordOtherAssetObservation,recordOtherAssetEvent,saveAlertPreferences} from "./actions";
import {FormFeedback,SubmitButton} from "@/components/form-feedback";
import type {OtherPositionRow,AlertPreferenceRow} from "./data";

export function OtherAssetForm({portfolioId}:{portfolioId:string}){const [state,submit]=useActionState(createOtherAsset,{});
return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/><h2 className="text-xl font-semibold">Add other asset or fixed-income position</h2>
<div className="grid gap-4 sm:grid-cols-2"><label>Type<select name="kind"><option>gold</option><option>silver</option><option>sgb</option><option>fd</option><option>rd</option><option>govt_security</option><option>corporate_bond</option><option>banking</option><option>cash</option><option>insurance</option><option>business</option><option>art</option><option>collectible</option><option>vehicle</option><option>personal_use</option><option>other</option></select></label>
<label>Name<input name="name" required maxLength={160}/></label><label>Institution / issuer<input name="institution" required maxLength={160}/></label><label>Currency<input name="currency" defaultValue="INR" pattern="[A-Z]{3}" required/></label>
<label>Quantity / units (optional)<input name="quantity" defaultValue="0" inputMode="decimal" required/></label><label>Principal / cost<input name="principal" defaultValue="0" inputMode="decimal" required/></label>
<label>Interest rate (%)<input name="interestRate" defaultValue="0" inputMode="decimal" required/></label><label>Maturity date (optional)<input name="maturityOn" type="date" max="2100-12-31"/></label>
<label>Source / statement<input name="source" required maxLength={160}/></label></div><FormFeedback state={state}/><SubmitButton>Add/reconcile position</SubmitButton></form>;
}

export function OtherObservationForm({portfolioId,positions}:{portfolioId:string;positions:OtherPositionRow[]}){
 const [state,submit]=useActionState(recordOtherAssetObservation,{});
 return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/><h2 className="text-xl font-semibold">Append position value</h2>
 <div className="grid gap-4 sm:grid-cols-2"><label>Position<select name="positionId" required>{positions.map((p)=><option value={p.id} key={p.id}>{p.name} / {p.institution}</option>)}</select></label>
 <label>Effective date<input name="date" type="date" required max={new Date().toISOString().slice(0,10)}/></label><label>Current value<input name="value" inputMode="decimal" required/></label>
 <label>Source / evidence<input name="source" required maxLength={160}/></label></div><FormFeedback state={state}/><SubmitButton>Save position value</SubmitButton></form>;
}

export function OtherEventForm({portfolioId,positions}:{portfolioId:string;positions:OtherPositionRow[]}){
 const [state,submit]=useActionState(recordOtherAssetEvent,{});
 return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/><h2 className="text-xl font-semibold">Record income or movement</h2>
 <div className="grid gap-4 sm:grid-cols-2"><label>Position<select name="positionId" required>{positions.map((p)=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label>
 <label>Event<select name="kind"><option>deposit</option><option>withdrawal</option><option>interest</option><option>dividend</option><option>purchase</option><option>sale</option><option>maturity</option><option>fee</option><option>other</option></select></label>
 <label>Date<input name="date" type="date" required max={new Date().toISOString().slice(0,10)}/></label><label>External/reference ID<input name="externalId" required maxLength={160}/></label>
 <label>Amount<input name="amount" defaultValue="0" inputMode="decimal" required/></label><label>Fee<input name="fee" defaultValue="0" inputMode="decimal" required/></label>
 <label>Source<input name="source" required maxLength={120}/></label></div><FormFeedback state={state}/><SubmitButton>Save position event</SubmitButton></form>;
}

export function AlertPreferenceForm({portfolioId,preferences}:{portfolioId:string;preferences:AlertPreferenceRow}) {
 const [state,submit]=useActionState(saveAlertPreferences,{});
 return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/><h2 className="text-xl font-semibold">In-app alert preferences</h2>
 <div className="grid gap-4 sm:grid-cols-3"><label>Maturity warning days<input name="maturityDays" type="number" min="1" max="365" defaultValue={preferences.maturity_days}/></label>
 <label>Valuation stale days<input name="valuationStaleDays" type="number" min="1" max="365" defaultValue={preferences.valuation_stale_days}/></label>
 <label>Sync stale hours<input name="syncStaleHours" type="number" min="1" max="720" defaultValue={preferences.sync_stale_hours}/></label></div>
 <label className="flex items-start gap-3"><input type="checkbox" name="enabled" defaultChecked={preferences.enabled} className="mt-1"/>Enable in-app deterministic alerts</label>
 <FormFeedback state={state}/><SubmitButton>Save alert preferences</SubmitButton></form>;
}
