import Link from "next/link";

export default function SetupPage() {
  return <main className="mx-auto max-w-2xl space-y-6 px-6 py-24">
    <p className="eyebrow">WEALTHOS / setup required</p>
    <h1 className="text-3xl font-semibold">Connect your private database</h1>
    <div className="panel space-y-4">
      <p>Supabase configuration is missing or invalid. No demonstration portfolio is substituted.</p>
      <ol className="list-decimal space-y-3 pl-5 text-sm">
        <li>Follow the repository README to start local Supabase or provision your project.</li>
        <li>Set the public Supabase URL, publishable key and site URL in your local environment. Use HTTPS outside localhost.</li>
        <li>Apply migrations, disable public signup and invite the owner through Supabase.</li>
        <li>Restart the application after updating environment variables.</li>
      </ol>
    </div>
    <Link href="/login" className="font-medium text-primary underline">Go to sign in</Link>
  </main>;
}
