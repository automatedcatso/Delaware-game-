const paths={
 play:'M6 3.5v17l14-8.5z', arrow:'M2 12h19m-6-6 6 6-6 6',
 book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
 dial:'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 story:'M12 21S2 15 2 8.5a5.4 5.4 0 0 1 10-2 5.4 5.4 0 0 1 10 2C22 15 12 21 12 21ZM4 12h5l2-3 2 6 2-3h5',
 people:'M10 13a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9ZM2 21c0-10 16-10 16 0M16 4a4.5 4.5 0 0 1 0 9m2 1q4 1 4 7',
 sound:'M3 9h4l5-5v16l-5-5H3Zm13-2q4 5 0 10m3-13q6 8 0 16',
 mute:'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 close:'M5 5l14 14M5 19 19 5',pause:'M9 5v14m6-14v14',
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10a7 7 0 1 0 14 0m-7 7v5m-4 0h8',
 map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6 3V6',
 time:'M4 10a8.5 8.5 0 1 1 .4 6M4 4v6h6m2-3v6l3 2',
 diamond:'M12 2l8 10-8 10-8-10zm0 6 3 4-3 4-3-4z'
}
export const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
export const button=(id,label,symbol,cls='')=>'<button class="'+cls+'" data-do="'+id+'" aria-label="'+label+'" title="'+label+'">'+(symbol?icon(symbol):'')+(cls==='round'?'':label)+(cls==='primary'?icon('arrow'):'')+'</button>'
