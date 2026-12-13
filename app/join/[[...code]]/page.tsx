import {Suspense} from "react";

async function Message({params}: {params: Promise<{code: number}>})
{
	const {code} = await params;
	return <p>{JSON.stringify(code)} {code != null ? "t" : "f"}</p>;
}

export default async function Page({params}: {params: Promise<{code: number}>})
{
	return (
		<Suspense fallback={<p>Loading…</p>}>
			<Message params={params} />
		</Suspense>
	)
}