const { default: makeWASocket, useMultiFileAuthState, downloadContentFromMessage, delay } = require('@whiskeysockets/baileys');
const pino = require('pino');

const BOT_NUMBER = '201146100465';
const OWNERS = ['201146100465','201121023077'];
const DEV_NAME = 'لورد الدم';
const CHANNEL_NAME = '🩸👑 قناة لورد الدم 👑🩸';
const CHANNEL_URL = 'https://whatsapp.com/channel/0029VbE75gfEFeXtav37tn47';
const CHANNEL_JID = '120363025555555555@newsletter';
const logger = pino({ level: 'silent' });
const warnings = new Map(), muted = new Set(), groupSettings = new Map();
const botState = { sleep: false, mode: 'عام' };
function getSettings(g){ if(!groupSettings.has(g)) groupSettings.set(g,{antiLink:true,antiBad:true}); return groupSettings.get(g); }
function norm(id){ return (id||'').split('@')[0].split(':')[0]; }
const FORWARDED = { forwardingScore: 999, isForwarded: true, forwardedNewsletterMessageInfo: { newsletterJid: CHANNEL_JID, newsletterName: CHANNEL_NAME, serverMessageId: 1 } };
const BAD_WORDS = ['كس امك','كسمك','عرص','منيوك','مانيوك','خول','حمار','كلب','ابن الكلب','متناكة','متناك','ابن المتناكة','شرموطة','شرموط','ابن الشرموطة','زبالة','قحبة','ابن قحبة','ابن منيوك','يا وسخ','ابن الفجر','ابن الزانية'];
const LINK_REGEX = /(https?:\/\/|www\.|chat\.whatsapp\.com|whatsapp\.com|t\.me|telegram|instagram\.com|facebook\.com|youtube\.com|youtu\.be|\.com|\.net)/i;

async function start(){
  const { state, saveCreds } = await useMultiFileAuthState('session-bot');
  const sock = makeWASocket({ auth: state, printQRInTerminal:false, browser:['Ubuntu','Chrome','20.0.04'], logger, syncFullHistory:false, markOnlineOnConnect:false });
  sock.ev.on('creds.update', saveCreds);
  let asked = state.creds.registered;
  sock.ev.on('connection.update', async(u)=>{
    if(u.connection==='open'){ console.log(`\n✅ البوت شغال - ${BOT_NUMBER} 👑\n`); return; }
    if(u.connection==='close'){ console.log('⚠️ انقطع، هحاول تاني...'); setTimeout(start,5000); return; }
    if(!state.creds.registered && !asked){ asked=true; await delay(3000); try{ const code=await sock.requestPairingCode(BOT_NUMBER); console.log(`\n👑 الرقم: ${BOT_NUMBER}\n👑 الكود: ${code}\n`); }catch(e){ console.log('❌ '+e.message); } }
  });

  // دالة الريأكت + الرد على نفس الرسالة + زرارين
  async function reactAndReply(from, m, text){
    try{ await sock.sendMessage(from, { react: { text: '❤️', key: m.key } }); }catch{}
    await sock.sendMessage(from, {
      text: text,
      footer: `بوت ${DEV_NAME} 👑`,
      templateButtons: [
        { index: 1, quickReplyButton: { displayText: '📋 عرض الاوامر', id: 'اوامر' } },
        { index: 2, urlButton: { displayText: '📢 عرض القناة', url: CHANNEL_URL } }
      ],
      contextInfo: FORWARDED
    }, { quoted: m });
  }

  // دالة الرد على الرسالة بس من غير زرار
  async function replyOnly(from, m, text, mentions){
    try{ await sock.sendMessage(from, { react: { text: '🔥', key: m.key } }); }catch{}
    await sock.sendMessage(from, { text, mentions, contextInfo: FORWARDED }, { quoted: m });
  }

  sock.ev.on('group-participants.update', async(u)=>{
    try{
      if(u.action==='add' && u.participants.includes(sock.user.id)){
        await delay(2000);
        const meta=await sock.groupMetadata(u.id); const mem=meta.participants.map(p=>p.id);
        const tp=OWNERS.map(n=>n+'@s.whatsapp.net').filter(id=>mem.includes(id));
        if(tp.length){ try{ await sock.groupParticipantsUpdate(u.id,tp,'promote'); }catch{} }
        await sock.sendMessage(u.id,{text:`🩸 اهلا بيكم نورتوا 🩸\n👑 تم تنصيب بوت ${DEV_NAME}\n👑 تم رفع المطور ${DEV_NAME} مشرف ✅\n❤️ صنع بالحب بواسطة ${DEV_NAME} ❤️`,contextInfo:FORWARDED});
        return;
      }
      if(u.action==='add'){
        for(const p of u.participants){
          if(OWNERS.includes(norm(p))){
            try{ await sock.groupParticipantsUpdate(u.id,[p],'promote'); }catch{}
            await sock.sendMessage(u.id,{text:`👑 اهلا بالمطور ${DEV_NAME} نورت 🩸\nتم رفعك ادمن على طول ✅`,mentions:[p],contextInfo:FORWARDED});
          } else {
            await sock.sendMessage(u.id,{text:`🩸 اهلا بيك نورت الجروب 🩸\n@${norm(p)}\n\n📜 *قوانين الجروب:*\n🚫 ممنوع اللينكات\n🚫 ممنوع الشتائم\n✅ تقعد باحترامك وادبك اشيلك على دماغي ❤️\nعلى راسي من فوق 🩸\n\n👑 بوت ${DEV_NAME}\n❤️ صنع بالحب بواسطة ${DEV_NAME} ❤️`,mentions:[p],contextInfo:FORWARDED});
          }
        }
      }
    }catch{}
  });

  const dt=()=>{ const d=new Date(); return { date:d.toLocaleDateString('ar-EG'), time:d.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}) }; };
  const line='🩸✦━─━─━─━─━─━─━─━─━✦🩸';
  const mMem=`${line}\n🩸👑┃ اوامر الاعضاء ┃👑🩸\n${line}\n│ .اضافة ┃ .طرد │\n│ .انذار ┃ .قفل │\n│ .فتح ┃ .ادمن │\n│ .اعفاء ┃ .لينك │\n│ .الاعدادات ┃ .منشن │\n│ .حذف ┃ .جروب │\n│ .كتم ┃ .فك_كتم │\n${line}`;
  const mPro=`${line}\n🩸🛡️┃ الحماية ┃🛡️🩸\n${line}\n│ .منع_اللينكات ┃ .السماح │\n│ .منع_الشتائم ┃ .لامنع │\n${line}`;
  const mDev=`${line}\n🩸👑┃ اوامر المطور فقط ┃👑🩸\n${line}\n│ .بروفايل ┃ .ارفعني │\n│ .نزلني ┃ .زرف │\n│ .ندم ┃ .هكر │\n│ .خاص ┃ .عام │\n│ .كشف ┃ .نائم │\n│ .صاحي ┃ .اخرج │\n${line}`;
  const mGam=`${line}\n🩸🎲┃ الالعاب ┃🎲🩸\n${line}\n│ .لعبه ┃ .تيتو │\n${line}`;
  const allCmd=(n)=>{ const t=dt(); return `╔══════════════════╗\n🩸🩸👑 بوت ${DEV_NAME} 👑🩸🩸\n👤 ${n}\n📅 ${t.date} - 🕐 ${t.time}\n╚══════════════════╝\n\n${mMem}\n\n${mPro}\n\n${mDev}\n\n${mGam}\n\n${line}\n🩸🩸 ${CHANNEL_NAME} 🩸🩸\n❤️ صنع بالحب بواسطة ${DEV_NAME} ❤️\n${line}`; };
  const ttt=new Map();
  const board=(b)=>`${b[0]||'1'} | ${b[1]||'2'} | ${b[2]||'3'}\n---------\n${b[3]||'4'} | ${b[4]||'5'} | ${b[5]||'6'}\n---------\n${b[6]||'7'} | ${b[7]||'8'} | ${b[8]||'9'}`;

  sock.ev.on('messages.upsert', async({messages})=>{
    try{
      const m=messages[0]; if(!m.message) return;
      const from=m.key.remoteJid, isGroup=from.endsWith('@g.us');
      const botNum=norm(sock.user?.id), isFromMe=m.key.fromMe;
      let sender=m.key.participant||m.key.remoteJid; if(isFromMe) sender=sock.user.id;
      const senderNum=norm(sender), isOwner=OWNERS.includes(senderNum)||(isFromMe&&OWNERS.includes(botNum));
      // بيرد على اي رسالة - حتى من نفسه ومن المطورين
      const senderName=m.pushName||senderNum;
      const text=(m.message.conversation||m.message.extendedTextMessage?.text||m.message.imageMessage?.caption||m.message.buttonsResponseMessage?.selectedButtonId||m.message.templateButtonReplyMessage?.selectedId||'').trim();
      console.log(`📩 من ${senderNum}: ${text}`);
      const lower=text.toLowerCase(), quoted=m.message.extendedTextMessage?.contextInfo, mentioned=quoted?.mentionedJid||[];
      if(botState.sleep && !isOwner){ if(lower!=='.صاحي' && lower!=='صاحي') return; }
      if(botState.mode==='خاص' && isGroup && !isOwner) return;
      const viewOnce = m.message.viewOnceMessageV2?.message || m.message.viewOnceMessage?.message;
      if(viewOnce){ const img = viewOnce.imageMessage || viewOnce.videoMessage; if(img){ try{ const s=await downloadContentFromMessage(img, img.mimetype?.includes('video')?'video':'image'); let buf=Buffer.from([]); for await(const c of s) buf=Buffer.concat([buf,c]); await sock.sendMessage(from,{image:buf,caption:`👁️ تم كشف الصورة المخفية\n👤 من: @${senderNum}\n👑 بوت ${DEV_NAME}`,mentions:[sender],contextInfo:FORWARDED},{quoted:m}); }catch{} return; } }
      if(isGroup && muted.has(from+'|'+sender) && !isOwner){ try{ await sock.sendMessage(from,{delete:{remoteJid:from,fromMe:false,id:m.key.id,participant:sender}}); }catch{} return; }

      // ===== الحماية - يمسح اللينك بس لو البوت ادمن =====
      if(isGroup && !isFromMe){
        try{
          const st=getSettings(from); let v=null;
          if(st.antiLink && LINK_REGEX.test(text)) v='لينك 🔗';
          else if(st.antiBad && BAD_WORDS.some(w=>lower.includes(w))) v='شتيمة 🤬';
          if(v){
            // اتأكد ان البوت ادمن الاول
            const meta=await sock.groupMetadata(from);
            const me=meta.participants.find(p=>norm(p.id)===botNum);
            if(!me?.admin){ console.log('البوت مش ادمن - مش همسح'); }
            else{
              try{ await sock.sendMessage(from,{delete:{remoteJid:from,fromMe:false,id:m.key.id,participant:sender}}); console.log('✅ تم مسح '+v); }catch(e){ console.log('❌ فشل المسح '+e.message); }
              const k=from+'|'+sender, c=(warnings.get(k)||0)+1; warnings.set(k,c);
              if(c>=3){ warnings.delete(k); await sock.sendMessage(from,{text:`🚨 تم رصد مخالفة\n👤 @${senderNum}\n📝 ${v}\n❌ 3/3 - طرد`,mentions:[sender],contextInfo:FORWARDED},{quoted:m}); try{ await sock.groupParticipantsUpdate(from,[sender],'remove'); }catch{} }
              else await sock.sendMessage(from,{text:`⚠️ تم رصد مخالفة\n👤 @${senderNum}\n📝 ${v}\n🔢 ${c}/3\nتم مسح رسالتك ✅`,mentions:[sender],contextInfo:FORWARDED},{quoted:m});
              return;
            }
          }
        }catch{}
      }

      // سلامات - بيرد على رسالتك
      if(lower==='السلام عليكم'||lower==='سلام عليكم'||lower==='سلام'){ await reactAndReply(from,m,'وعليكم السلام ورحمة الله وبركاته 🩸👑'); return; }
      if(lower==='صباح الخير'||lower==='صباح الفل'||lower==='صباح النور'){ await reactAndReply(from,m,'صباح النور والهيبة يا لورد الدم ☀️🩸🔥'); return; }
      if(lower==='مساء الخير'||lower==='مساء الفل'||lower==='مساء النور'){ await reactAndReply(from,m,'مساء النور يا لورد الدم 🌙🩸'); return; }
      if(lower==='الحاكم'||lower==='حاكم'||lower==='لورد الدم'||lower==='لورد'){ await reactAndReply(from,m,'꧁༒☬ ٱڵـلـورد ۦ ٱڵـدم ☬༒꧂ 🩸'); return; }

      if(lower==='مطور'||lower==='.مطور'){ const t=dt(); await replyOnly(from,m,`╔══════════════════╗\n🩸🩸👑 المطور 👑🩸🩸\n👤 ${DEV_NAME}\n📞 الرقم الاول: 01146100465 ✅\n📞 الرقم التاني: 01121023077 ✅\n📅 ${t.date} - 🕐 ${t.time}\n❤️ صنع بالحب بواسطة ${DEV_NAME} ❤️\n╚══════════════════╝`); return; }
      if(lower==='اعضاء'||lower==='.اعضاء'){ await replyOnly(from,m,mMem); return; }
      if(lower==='الحمايه'||lower==='حمايه'||lower==='.الحمايه'){ await replyOnly(from,m,mPro); return; }
      if(lower==='العاب'||lower==='.العاب'){ await replyOnly(from,m,mGam); return; }
      if(['بوت','.بوت','.اوامر','اوامر','menu','.menu','قايمة','عرض الاوامر','.عرض الاوامر'].includes(lower)){
        if(lower==='بوت'){ const t=dt(); await reactAndReply(from,m,`╔══════════════════╗\n🩸🩸👑 𝐋𝐎𝐑𝐃 𝐁𝐋𝐎𝐎𝐃 👑🩸🩸\n👤 ${senderName}\n👑 المطور: ${DEV_NAME}\n📅 ${t.date} - 🕐 ${t.time}\n❤️ صنع بالحب بواسطة ${DEV_NAME} ❤️\n╚══════════════════╝\n\nاكتب *اوامر* عشان تشوف كل الاوامر 👑`); return; }
        // القايمة الكاملة + زرارين
        try{ await sock.sendMessage(from, { react: { text: '📋', key: m.key } }); }catch{}
        await sock.sendMessage(from, { text: allCmd(senderName), footer: `بوت ${DEV_NAME} 👑`, templateButtons: [ { index: 1, quickReplyButton: { displayText: '📋 عرض الاوامر', id: 'اوامر' } }, { index: 2, urlButton: { displayText: '📢 عرض القناة', url: CHANNEL_URL } } ], contextInfo: FORWARDED }, { quoted: m });
        return;
      }
      if(lower==='.قناة'||lower==='قناة'){ await replyOnly(from,m,`🩸🩸 ${CHANNEL_NAME} 🩸🩸\n${CHANNEL_URL}`); return; }

      if(lower.startsWith('.تنصيب')||lower.startsWith('تنصيب')){
        let tn=text.replace(/\.?تنصيب/i,'').trim().replace(/[^0-9]/g,'');
        if(!tn){ await replyOnly(from,m,'👑 اكتب:\n.تنصيب 2011xxxxxxxxx'); return; }
        if(tn.startsWith('0')) tn='20'+tn.slice(1);
        await replyOnly(from,m,`⏳ بجهز الكود لرقم ${tn}...\nاكتب الكود بسرعة اول ما يطلع`);
        try{
          const {state:ss,saveCreds:sv}=await useMultiFileAuthState(`session-sub-${tn}`);
          const sub=makeWASocket({auth:ss,printQRInTerminal:false,browser:['Ubuntu','Chrome','20.0.04'],logger,syncFullHistory:false,markOnlineOnConnect:false});
          sub.ev.on('creds.update',sv);
          if(!ss.creds.registered){
            await delay(1500);
            const code=await sub.requestPairingCode(tn);
            await sock.sendMessage(from,{text:`${code}`,contextInfo:FORWARDED},{quoted:m});
            await sock.sendMessage(from,{text:`👑 الكود فوق 👆 لرقم ${tn}\nافتح واتساب الرقم ده > الاجهزة المرتبطة > ربط جهاز > ربط برقم هاتف > اكتب الكود بسرعة`,contextInfo:FORWARDED},{quoted:m});
            console.log(`👑 كود تنصيب ${tn}: ${code}`);
            setTimeout(()=>{ try{sub.end();}catch{} },180000);
          } else { await replyOnly(from,m,'✅ الرقم ده مربوط قبل كده'); try{sub.end();}catch{} }
        }catch(e){ await replyOnly(from,m,'❌ حصل خطأ - جرب .تنصيب تاني بعد دقيقة'); }
        return;
      }

      if(!text.startsWith('.')){
        if(isGroup && ttt.has(from) && /^[1-9]$/.test(text.trim())){ let b=ttt.get(from); const idx=parseInt(text.trim())-1; if(b[idx]){ await replyOnly(from,m,'❌ متاخد'); return; } b[idx]='❌'; const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]; if(wins.some(w=>w.every(i=>b[i]==='❌'))){ await replyOnly(from,m,`🎉 كسبت @${senderNum} 👑\n\n${board(b)}`,[sender]); ttt.delete(from); return; } if(b.every(c=>c)){ await replyOnly(from,m,`🤝 تعادل!\n\n${board(b)}`); ttt.delete(from); return; } const e=b.map((c,i)=>c?null:i).filter(x=>x!==null); b[e[Math.floor(Math.random()*e.length)]]='⭕'; if(wins.some(w=>w.every(i=>b[i]==='⭕'))){ await replyOnly(from,m,`😂 البوت كسب!\n\n${board(b)}`); ttt.delete(from); return; } await replyOnly(from,m,`🎲 دورك @${senderNum}\nاكتب رقم 1-9\n\n${board(b)}`,[sender]); return; }
        return;
      }
      const parts=text.slice(1).split(' '), cmd=parts[0], args=parts.slice(1), argText=args.join(' ');
      if(cmd==='اضافة' && isGroup){ let n=argText.replace(/[^0-9]/g,''); if(mentioned.length) n=norm(mentioned[0]); if(!n) return replyOnly(from,m,'👑 .اضافة 2011xxxxxxxxx'); try{ await sock.groupParticipantsUpdate(from,[n+'@s.whatsapp.net'],'add'); await replyOnly(from,m,`✅ تم اضافة @${n}`,[n+'@s.whatsapp.net']); }catch{ await replyOnly(from,m,'❌ مقدرتش - البوت لازم يكون مشرف'); } return; }
      if(cmd==='طرد' && isGroup){ if(!mentioned.length) return replyOnly(from,m,'👑 .طرد @عضو'); try{ await sock.groupParticipantsUpdate(from,mentioned,'remove'); await replyOnly(from,m,`✅ تم طرد @${norm(mentioned[0])}`,mentioned); }catch{ await replyOnly(from,m,'❌ مقدرتش - البوت لازم يكون مشرف'); } return; }
      if(cmd==='انذار' && isGroup){ if(!mentioned.length) return replyOnly(from,m,'👑 .انذار @عضو'); const t=mentioned[0], k=from+'|'+t, c=(warnings.get(k)||0)+1; warnings.set(k,c); if(c>=3){ warnings.delete(k); await replyOnly(from,m,`🚨 @${norm(t)} 3 انذارات - طرد`,[t]); try{ await sock.groupParticipantsUpdate(from,[t],'remove'); }catch{} } else await replyOnly(from,m,`⚠️ انذار @${norm(t)}\n🔢 ${c}/3`,[t]); return; }
      if(cmd==='قفل' && isGroup){ try{ await sock.groupSettingUpdate(from,'announcement'); await replyOnly(from,m,'🔒 تم قفل الجروب'); }catch{ await replyOnly(from,m,'❌ البوت لازم يكون مشرف'); } return; }
      if(cmd==='فتح' && isGroup){ try{ await sock.groupSettingUpdate(from,'not_announcement'); await replyOnly(from,m,'🔓 تم فتح الجروب'); }catch{ await replyOnly(from,m,'❌ البوت لازم يكون مشرف'); } return; }
      if((cmd==='ادمن'||cmd==='ترقية'||cmd==='رفع') && isGroup){ if(!mentioned.length) return replyOnly(from,m,'👑 .ادمن @عضو'); try{ await sock.groupParticipantsUpdate(from,mentioned,'promote'); await replyOnly(from,m,`👑 تم رفع @${norm(mentioned[0])} ادمن ✅`,mentioned); }catch{ await replyOnly(from,m,'❌ البوت لازم يكون مشرف'); } return; }
      if((cmd==='اعفاء'||cmd==='تخفيض'||cmd==='تنزيل') && isGroup){ if(!mentioned.length) return replyOnly(from,m,'👑 .اعفاء @عضو'); try{ await sock.groupParticipantsUpdate(from,mentioned,'demote'); await replyOnly(from,m,`✅ تم اعفاء @${norm(mentioned[0])}`,mentioned); }catch{ await replyOnly(from,m,'❌ البوت لازم يكون مشرف'); } return; }
      if(cmd==='لينك' && isGroup){ try{ const code=await sock.groupInviteCode(from); await replyOnly(from,m,`🔗 لينك الجروب:\nhttps://chat.whatsapp.com/${code}`); }catch{ await replyOnly(from,m,'❌ مقدرتش'); } return; }
      if(cmd==='الاعدادات' && isGroup){ const st=getSettings(from), meta=await sock.groupMetadata(from); await replyOnly(from,m,`⚙️ الاعدادات\n👥 ${meta.subject}\n👤 ${meta.participants.length}\n🔗 لينكات: ${st.antiLink?'شغال ✅':'واقف ❌'}\n🤬 شتايم: ${st.antiBad?'شغال ✅':'واقف ❌'}\n❤️ صنع بالحب بواسطة ${DEV_NAME} ❤️`); return; }
      if(cmd==='منشن' && isGroup){ const meta=await sock.groupMetadata(from), mem=meta.participants.map(p=>p.id); let t='👑 *منشن للكل:*\n\n'; mem.forEach(id=>t+=`@${norm(id)} `); await replyOnly(from,m,t,mem); return; }
      if(cmd==='حذف' && isGroup){ if(!quoted?.stanzaId) return replyOnly(from,m,'👑 رد على الرسالة واكتب .حذف'); try{ await sock.sendMessage(from,{delete:{remoteJid:from,fromMe:false,id:quoted.stanzaId,participant:quoted.participant}}); }catch{ await replyOnly(from,m,'❌ البوت لازم يكون مشرف'); } return; }
      if(cmd==='جروب' && isGroup){ const meta=await sock.groupMetadata(from); await replyOnly(from,m,`👥 *${meta.subject}*\n👤 ${meta.participants.length}`); return; }
      if(cmd==='كتم' && isGroup){ if(!mentioned.length) return replyOnly(from,m,'👑 .كتم @عضو'); muted.add(from+'|'+mentioned[0]); await replyOnly(from,m,`🔇 تم كتم @${norm(mentioned[0])}`,mentioned); return; }
      if(cmd==='فك_كتم' && isGroup){ if(!mentioned.length) return replyOnly(from,m,'👑 .فك_كتم @عضو'); muted.delete(from+'|'+mentioned[0]); await replyOnly(from,m,`🔊 فك كتم @${norm(mentioned[0])}`,mentioned); return; }
      if(cmd==='منع_اللينكات'){ getSettings(from).antiLink=true; await replyOnly(from,m,'🔗 منع اللينكات شغال ✅'); return; }
      if(cmd==='السماح'){ getSettings(from).antiLink=false; await replyOnly(from,m,'✅ تم السماح باللينكات'); return; }
      if(cmd==='منع_الشتائم'){ getSettings(from).antiBad=true; await replyOnly(from,m,'🤬 منع الشتائم شغال ✅'); return; }
      if(cmd==='لامنع'){ getSettings(from).antiBad=false; await replyOnly(from,m,'✅ ايقاف منع الشتائم'); return; }
      if((cmd==='ارفعني'||cmd==='ارفعنى') && isGroup){
        try{
          const meta=await sock.groupMetadata(from);
          const me=meta.participants.find(p=>norm(p.id)===botNum);
          if(!me?.admin){ await replyOnly(from,m,'❌ البوت نفسه مش مشرف في الجروب ده\nارفع البوت 01146100465 مشرف الاول'); return; }
          await sock.groupParticipantsUpdate(from,[sender],'promote');
          await replyOnly(from,m,`🩸 تم رفعك ادمن يا @${senderNum} 👑\n❤️ صنع بالحب بواسطة ${DEV_NAME} ❤️`,[sender]);
        }catch(e){ await replyOnly(from,m,'❌ مقدرتش ارفعك - اتأكد ان البوت مشرف'); }
        return;
      }
      if((cmd==='نزلني'||cmd==='نزلنى') && isGroup){
        try{
          const meta=await sock.groupMetadata(from);
          const me=meta.participants.find(p=>norm(p.id)===botNum);
          if(!me?.admin){ await replyOnly(from,m,'❌ البوت نفسه مش مشرف'); return; }
          await sock.groupParticipantsUpdate(from,[sender],'demote');
          await replyOnly(from,m,`✅ تم تنزيلك يا @${senderNum}`,[sender]);
        }catch{ await replyOnly(from,m,'❌ مقدرتش انزلك - ممكن تكون انت مالك الجروب'); }
        return;
      }
      const onlyDev=()=>replyOnly(from,m,'❌ للمطور فقط 👑');
      if(cmd==='بروفايل'){ if(!isOwner) return onlyDev(); let t=sender; if(quoted?.participant) t=quoted.participant; else if(mentioned.length) t=mentioned[0]; try{ const pp=await sock.profilePictureUrl(t,'image'); await sock.sendMessage(from,{image:{url:pp},caption:`👑 بروفايل @${norm(t)}`,mentions:[t],contextInfo:FORWARDED},{quoted:m}); }catch{ await replyOnly(from,m,`👑 @${norm(t)} معندوش صورة`,[t]); } return; }
      if((cmd==='زرف'||cmd==='ظرف') && isGroup){ if(!isOwner) return onlyDev(); const meta=await sock.groupMetadata(from); await replyOnly(from,m,'👑 جاري زرف...'); try{ await sock.removeProfilePicture(from); }catch{} try{ await sock.groupUpdateSubject(from,'تم زرفه بواسطة لورد الدم 👑'); }catch{} try{ await sock.groupUpdateDescription(from,'تم زرفه بواسطة لورد الدم 👑'); }catch{} const all=meta.participants.map(p=>p.id).filter(id=>norm(id)!==botNum && !OWNERS.includes(norm(id))); for(let i=0;i<all.length;i+=5){ try{ await sock.groupParticipantsUpdate(from,all.slice(i,i+5),'remove'); }catch{} await delay(1000); } await replyOnly(from,m,'👑 تم زرفه بواسطة لورد الدم'); return; }
      if(cmd==='ندم' && isGroup){ if(!isOwner) return onlyDev(); const meta=await sock.groupMetadata(from), adm=meta.participants.filter(p=>p.admin).map(p=>p.id).filter(id=>norm(id)!==botNum); if(adm.length) await sock.groupParticipantsUpdate(from,adm,'demote'); await replyOnly(from,m,`👑 تم تنزيل كل المشرفين (${adm.length}) ✅`); return; }
      if(cmd==='هكر'){ if(!isOwner) return onlyDev(); const t=mentioned.length?mentioned[0]:sender; await replyOnly(from,m,`👑 جاري تهكير @${norm(t)}...\n😂 بهزر يا لورد الدم 👑`,[t]); return; }
      if(cmd==='خاص'){ if(!isOwner) return onlyDev(); botState.mode='خاص'; await replyOnly(from,m,'🔒 تم تفعيل الخاص'); return; }
      if(cmd==='عام'){ if(!isOwner) return onlyDev(); botState.mode='عام'; await replyOnly(from,m,'🌐 تم تفعيل العام'); return; }
      if(cmd==='كشف'){ if(!isOwner) return onlyDev(); await replyOnly(from,m,'👑 ابعت الصورة المخفية وانا هكشفها لوحدي 👁️'); return; }
      if(cmd==='نائم'){ if(!isOwner) return onlyDev(); botState.sleep=true; await replyOnly(from,m,'😴 البوت نام... .صاحي عشان يصحى'); return; }
      if(cmd==='صاحي'){ if(!isOwner) return onlyDev(); botState.sleep=false; await replyOnly(from,m,'☀️ البوت صحي يا لورد الدم 👑'); return; }
      if(cmd==='اخرج' && isGroup){ if(!isOwner) return onlyDev(); await replyOnly(from,m,'👑 سلام...'); await sock.groupLeave(from); return; }
      if(cmd==='لعبه'||cmd==='لعبة'){ const r=Math.floor(Math.random()*100); await replyOnly(from,m,`🎲 حظك: ${r}% 👑`,[sender]); return; }
      if(cmd==='تيتو'){ ttt.set(from,Array(9).fill(null)); await replyOnly(from,m,`🎲 *تيتو*\nانت ❌ والبوت ⭕\nاكتب رقم 1-9\n\n${board(Array(9).fill(null))}`); return; }
    }catch(e){ console.log('خطأ: '+e.message); }
  });
}
start();
