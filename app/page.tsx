"use client"

import "./page.css"

export default function Home()
{
	return (
		<>
			<section>
				<h1>Host game</h1>
				<form id="createForm" action="/join/">
					<input type="submit" value="Create game" />
				</form>
			</section>
			<section>
				<h1>Join game</h1>
				<form id="joinForm">
					<input type="number" onChange={function (event)
					{
						const form = document.querySelector<HTMLFormElement>("#joinForm");
						if (form)
							form.action = "/join/" + event.target.value;
					}}/>
					<input type="submit" value="Join" />
				</form>
			</section>
		</>
	);
}