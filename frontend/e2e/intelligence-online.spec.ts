import {test,expect} from '@playwright/test';
import {sustainedPlayback,type MediaObservation} from './support/realPlayback';
const live=(globalThis as unknown as {process?:{env:Record<string,string|undefined>}}).process?.env.M40_REAL_VIDEO==='1';
// Provider pages can contain tokens in request URLs: persist only sanitized observations, never a trace.
test.use({trace:'off'});
test('ONLINE sustained official playback with real gesture, decoded frames and stable iframe',async({page,browserName})=>{
 test.skip(!live||browserName!=='chromium','Opt-in real internet playback, not a mocked video or a CI requirement.');test.setTimeout(75000);
 const samples:MediaObservation[]=[],network:{host:string;status?:number;error?:string}[]=[],consoleCounts={errors:0};let embedNavigations=0;
 const mediaHost=(url:string)=>{try{const host=new URL(url).hostname;return host.endsWith('.googlevideo.com')?host:null;}catch{return null;}};
 page.on('requestfailed',r=>{const host=mediaHost(r.url());if(host)network.push({host,error:r.failure()?.errorText});});
 page.on('response',r=>{const host=mediaHost(r.url());if(host)network.push({host,status:r.status()});});
 page.on('console',m=>{if(m.type()==='error')consoleCounts.errors++;});
 page.on('framenavigated',f=>{if(f.url().startsWith('https://www.youtube-nocookie.com/embed/RttvubuBhAE'))embedNavigations++;});
 try{
  await page.goto('/?demo=local&lab=math&topic=math-functions&open=lab');const j=page.getByRole('region',{name:'Your learning journey'});await j.getByRole('button',{name:'Guided lesson',exact:true}).click();await j.getByRole('button',{name:'3. Predict',exact:true}).click();await j.getByRole('radio',{name:'(−2, 0)',exact:true}).check();await j.getByRole('button',{name:'Check answer',exact:true}).click();await j.getByRole('button',{name:'Open learning analysis & videos',exact:true}).click();const p=page.getByRole('complementary',{name:'Learning analysis & resources'});await p.getByRole('button',{name:'Analyze My Learning',exact:true}).click();const card=p.getByTestId('resource-ka-shifts');
  await expect(page.locator('iframe')).toHaveCount(0);await card.getByRole('button',{name:'Expand video learning',exact:true}).click();await expect(page.locator('iframe')).toHaveCount(0);await card.getByRole('button',{name:'Load official YouTube player',exact:true}).click();const iframe=page.getByTestId('learning-video-player');await expect(iframe).toHaveAttribute('src','https://www.youtube-nocookie.com/embed/RttvubuBhAE?playsinline=1&rel=0');await iframe.scrollIntoViewIfNeeded();await page.bringToFront();
  const frame=page.frameLocator('[data-testid="learning-video-player"]');await frame.getByRole('button',{name:/^Play(?: video)?$|^播放(?:视频)?$/}).filter({visible:true}).first().click({timeout:20000});
  const video=frame.locator('video').first();await expect.poll(()=>video.evaluate((v:HTMLVideoElement)=>!v.paused&&v.readyState>=2),{timeout:20000}).toBe(true);const handle=await video.elementHandle();expect(handle).not.toBeNull();
  const deadline=Date.now()+16000;
  while(Date.now()<deadline){samples.push(await handle!.evaluate(element=>{const v=element as HTMLVideoElement;return {wallMs:Date.now(),time:v.currentTime,paused:v.paused,ready:v.readyState,error:v.error?.code??null,frames:v.getVideoPlaybackQuality?.().totalVideoFrames??null,ad:!!v.closest('#movie_player')?.classList.contains('ad-showing'),connected:v.isConnected};}));if(sustainedPlayback(samples))break;await page.waitForTimeout(1000);}
  expect(sustainedPlayback(samples),'Five seconds of continuous official media progression; no seeking or mocks').toBe(true);expect(embedNavigations,'No unexpected iframe recreation/navigation').toBe(1);await page.screenshot({path:test.info().outputPath('real-player.png')});
  // Return focus explicitly from the cross-origin player, then use an ordinary keyboard gesture.
  const collapse=card.getByRole('button',{name:'Collapse and unload video',exact:true});await collapse.scrollIntoViewIfNeeded();await collapse.focus();await collapse.press('Enter');await expect(card.getByRole('button',{name:'Expand video learning',exact:true})).toHaveAttribute('aria-expanded','false');await expect(iframe).toHaveCount(0);
 }finally{
  const body=JSON.stringify({resourceId:'ka-shifts',videoId:'RttvubuBhAE',samples,embedNavigations,network:network.slice(-80),consoleCounts,mocked:false});console.log('M401_SANITIZED_PLAYBACK',body);await test.info().attach('sanitized-playback-observations',{body,contentType:'application/json'});
 }
});
