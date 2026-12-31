# voice + sound -> -14 LUFS, peak under -1 dB (two passes, gain then a gentle limiter), picture copied. usage (repo root): bash series/elfahman/videos/30-yawn/mix30.sh out/pic.mp4 out/final.mp4
set -e; D=series/elfahman/videos/30-yawn; M="[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0[v];[2:a]pan=stereo|c0=c0|c1=c0[s];[v][s]amix=inputs=2:normalize=0:duration=longest"
G=0
for k in 1 2 3; do
  I=$(ffmpeg -hide_banner -nostats -i $1 -i $D/audio/vo.mp3 -i $D/audio/sfx_mix.wav -filter_complex "$M,volume=${G}dB,alimiter=limit=0.82:attack=2:release=60:level=disabled,ebur128=peak=true[o]" -map "[o]" -f null - 2>&1 | grep -A20 Summary | awk '/ I:/{print $2}'); echo "gain $G -> $I LUFS"; G=$(python3 -c "print(round($G+(-14-($I)),2))")
done
ffmpeg -v error -y -i $1 -i $D/audio/vo.mp3 -i $D/audio/sfx_mix.wav -filter_complex "$M,volume=${G}dB,alimiter=limit=0.82:attack=2:release=60:level=disabled,apad[o]" -map 0:v -map "[o]" -c:v copy -c:a aac -b:a 192k -ar 48000 -t $(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 $1) -movflags +faststart $2
ffmpeg -hide_banner -nostats -i $2 -af ebur128=peak=true -vn -f null - 2>&1 | grep -A20 Summary | grep -E "I:|Peak:"
