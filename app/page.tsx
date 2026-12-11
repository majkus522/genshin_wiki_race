import "./main.css"

export default function Home()
{
	return (
		<>
			<div id="setup-screen">
				<div className="card center">
					<h2>Reach the target article using only links inside articles</h2>
					<p className="hint">Choose a start and a target page, then race as fast as you can. Live Wikipedia is used
						when available; otherwise a built-in mini-wiki keeps the game playable offline.</p>
					<div className="setup-row">
						<div><span className="label">Start</span><select id="start-select"></select></div>
						<div><span className="label">Target</span><select id="target-select"></select></div>
						<button id="start-btn">Start race ▶</button>
					</div>
					<p className="hint">Tip: the target page is highlighted in yellow once a link to it appears.</p>
				</div>
			</div>

			<div id="game-screen" style={{display: "none"}}>
				<div id="banner" className="banner" style={{display: "none"}}></div>
				<div className="path-bar" id="path-bar"></div>
				<div className="article card" id="article"></div>
				<div className="center" style={{marginBottom: 30}}>
					<button className="secondary" id="back-btn">← Back</button>
					<button className="secondary" id="giveup-btn">Give up</button>
				</div>
			</div>

			<div id="win-screen" style={{display: "none"}}>
				<div className="card center">
					<h2>🎉 You made it!</h2>
					<p id="win-sub"></p>
					<div className="win-stats">
						<div>
							<div className="num" id="win-clicks">0</div>
							<div className="lbl">clicks</div>
						</div>
						<div>
							<div className="num" id="win-time">0:00</div>
							<div className="lbl">time</div>
						</div>
						<div>
							<div className="num" id="win-path">0</div>
							<div className="lbl">pages visited</div>
						</div>
					</div>
					<p className="hint" id="win-pathlist"></p>
					<button id="play-again-btn">Play again 🔁</button>
				</div>
			</div>
		</>
	);
}