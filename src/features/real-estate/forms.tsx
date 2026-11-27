"use client";

import {useActionState} from "react";
import {createProperty,createPropertyLoan,recordPropertyLoanObservation,recordPropertyValuation,recordPropertyEvent,recordPropertyComparable} from "./actions";
import {FormFeedback,SubmitButton} from "@/components/form-feedback";
import type {PropertyRow,LoanRow} from "./data";

export function PropertyForm({portfolioId}:{portfolioId:string}){const [state,submit]=useActionState(createProperty,{});
return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/><h2 className="text-xl font-semibold">Add property</h2>
<div className="grid gap-4 sm:grid-cols-2"><label>Type<select name="kind"><option>apartment</option><option>villa</option><option>plot</option><option>land</option><option>commercial</option><option>other</option></select></label>
<label>Name<input name="name" required maxLength={160}/></label><label>Address<input name="address" required maxLength={240}/></label>
<label>City<input name="city" required maxLength={80}/></label><label>State<input name="state" required maxLength={80}/></label>
<label>Area<input name="area" required inputMode="decimal"/></label><label>Area unit<select name="areaUnit"><option>sqft</option><option>sqm</option><option>acre</option></select></label>
<label>Acquisition cost (INR)<input name="acquisitionCost" defaultValue="0" inputMode="decimal" required/></label>
<label>Acquired on (optional)<input name="acquiredOn" type="date" max={new Date().toISOString().slice(0,10)}/></label>
<label>Source / evidence<input name="source" required maxLength={120}/></label></div><FormFeedback state={state}/><SubmitButton>Add/reconcile property</SubmitButton></form>;
}

export function LoanForm({portfolioId,properties}:{portfolioId:string;properties:PropertyRow[]}){
 const [state,submit]=useActionState(createPropertyLoan,{});
 return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/><h2 className="text-xl font-semibold">Add property loan</h2>
 <div className="grid gap-4 sm:grid-cols-2"><label>Property<select name="propertyId" required>{properties.map((p)=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label>
 <label>Lender<input name="lender" required maxLength={160}/></label><label>Account/loan identifier<input name="accountIdentifier" required maxLength={160}/></label>
 <label>Original principal<input name="principal" inputMode="decimal" required/></label><label>Current outstanding<input name="currentOutstanding" inputMode="decimal" required/></label>
 <label>Interest rate (%)<input name="interestRate" defaultValue="0" inputMode="decimal" required/></label><label>EMI (optional)<input name="emi" defaultValue="0" inputMode="decimal" required/></label>
 <label>Source / statement<input name="source" required maxLength={120}/></label></div><p className="text-xs text-muted-foreground">Never enter bank passwords, OTPs or PINs. Keep gross property value and outstanding loan separate.</p>
 <FormFeedback state={state}/><SubmitButton>Save property loan</SubmitButton></form>;
}

export function LoanObservationForm({portfolioId,loans}:{portfolioId:string;loans:LoanRow[]}){
 const [state,submit]=useActionState(recordPropertyLoanObservation,{});
 return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/><h2 className="text-xl font-semibold">Append loan balance</h2>
 <div className="grid gap-4 sm:grid-cols-2"><label>Loan<select name="loanId" required>{loans.map((l)=><option value={l.id} key={l.id}>{l.lender} / {l.account_identifier}</option>)}</select></label>
 <label>Effective date<input name="date" type="date" required max={new Date().toISOString().slice(0,10)}/></label><label>Outstanding<input name="outstanding" inputMode="decimal" required/></label>
 <label>Source / statement<input name="source" required maxLength={160}/></label></div><FormFeedback state={state}/><SubmitButton>Save loan balance</SubmitButton></form>;
}

export function ValuationForm({portfolioId,properties}:{portfolioId:string;properties:PropertyRow[]}){
 const [state,submit]=useActionState(recordPropertyValuation,{});
 return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/><h2 className="text-xl font-semibold">Append property valuation</h2>
 <div className="grid gap-4 sm:grid-cols-2"><label>Property<select name="propertyId" required>{properties.map((p)=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label>
 <label>Effective date<input name="date" type="date" required max={new Date().toISOString().slice(0,10)}/></label><label>Gross value (INR)<input name="amount" inputMode="decimal" required/></label>
 <label>Valuation basis<select name="valuationType"><option>manual</option><option>comparable</option><option>override</option></select></label>
 <label>Evidence / source<input name="source" required maxLength={160}/></label>
 <label className="flex items-start gap-3"><input type="checkbox" name="isOverride" className="mt-1"/>Manually verified override</label></div>
 <FormFeedback state={state}/><SubmitButton>Save property valuation</SubmitButton></form>;
}

export function EventForm({portfolioId,properties}:{portfolioId:string;properties:PropertyRow[]}){
 const [state,submit]=useActionState(recordPropertyEvent,{});
 return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/><h2 className="text-xl font-semibold">Record property cash flow</h2>
 <div className="grid gap-4 sm:grid-cols-2"><label>Property<select name="propertyId" required>{properties.map((p)=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label>
 <label>Event<select name="kind"><option>rent</option><option>maintenance</option><option>improvement</option><option>acquisition</option><option>sale</option><option>emi_principal</option><option>emi_interest</option><option>other_income</option><option>other_expense</option></select></label>
 <label>Date<input name="date" type="date" required max={new Date().toISOString().slice(0,10)}/></label><label>External/reference ID<input name="externalId" required maxLength={160}/></label>
 <label>Amount<input name="amount" inputMode="decimal" required/></label><label>Fee<input name="fee" defaultValue="0" inputMode="decimal" required/></label>
 <label>Source / statement<input name="source" required maxLength={120}/></label></div><FormFeedback state={state}/><SubmitButton>Save property event</SubmitButton></form>;
}

export function ComparableForm({portfolioId,properties}:{portfolioId:string;properties:PropertyRow[]}){
 const [state,submit]=useActionState(recordPropertyComparable,{});
 return <form action={submit} className="panel space-y-4"><input type="hidden" name="portfolioId" value={portfolioId}/><h2 className="text-xl font-semibold">Add sourced comparable</h2>
 <div className="grid gap-4 sm:grid-cols-2"><label>Property<select name="propertyId" required>{properties.map((p)=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label>
 <label>Comparable name<input name="name" required maxLength={160}/></label><label>Address<input name="address" required maxLength={240}/></label>
 <label>Comparable area<input name="area" inputMode="decimal" required/></label><label>Area unit<select name="areaUnit"><option>sqft</option><option>sqm</option><option>acre</option></select></label>
 <label>Evidence type<select name="transactionType"><option>transacted</option><option>asking</option></select></label><label>Total price (INR)<input name="price" inputMode="decimal" required/></label>
 <label>Transaction/evidence date<input name="date" type="date" required max={new Date().toISOString().slice(0,10)}/></label>
 <label>Authorised source<input name="source" required maxLength={160}/></label></div><p className="text-xs text-muted-foreground">Use broker/actual transaction/government/licensed evidence only. No portal scraping or paid fabrication.</p>
 <FormFeedback state={state}/><SubmitButton>Add comparable</SubmitButton></form>;
}
