const SPOTIFY_CLIENT_ID = '3419e2dc668b45d58acfa79cf2d157b2';
const SPOTIFY_CLIENT_SECRET = 'bd9c08d56ce94d7197171233dbcf9625';

// ── Token ─────────────────────────────────────────────────────────────────────
export async function getSpotifyToken() {
    var cached = sessionStorage.getItem('spotify_token');
    var expiry = sessionStorage.getItem('spotify_token_expiry');
    if (cached && expiry && Date.now() < parseInt(expiry)) return cached;

    var res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': 'Basic ' + btoa(SPOTIFY_CLIENT_ID + ':' + SPOTIFY_CLIENT_SECRET)
        },
        body: 'grant_type=client_credentials'
    });
    var data = await res.json();
    if (!data.access_token) throw new Error('No token');
    sessionStorage.setItem('spotify_token', data.access_token);
    sessionStorage.setItem('spotify_token_expiry', String(Date.now() + data.expires_in * 1000));
    return data.access_token;
}

// ── Search queries per language+mood ─────────────────────────────────────────
var seedKeywords = {
    english: {
        happy: ['happy pop hits', 'feel good upbeat songs', 'positive energy pop'],
        sad: ['sad songs heartbreak', 'emotional indie pop', 'crying songs playlist'],
        energetic: ['workout pump up', 'high energy rock', 'running motivation music'],
        chill: ['lofi chill beats', 'relaxing acoustic', 'calm indie playlist'],
        romantic: ['romantic love songs', 'slow dance songs', 'love ballads'],
        angry: ['hard rock angry', 'metal intense', 'rage music playlist'],
        focused: ['study piano instrumental', 'focus classical music', 'concentration beats'],
        party: ['party dance hits', 'club banger edm', 'dance floor music']
    },
    hindi: {
        happy: ['bollywood happy dance', 'hindi upbeat songs', 'bollywood party hits'],
        sad: ['arijit singh sad', 'bollywood emotional sad songs', 'hindi heartbreak melody'],
        energetic: ['bollywood item songs', 'hindi workout songs', 'bollywood high energy'],
        chill: ['sufi bollywood chill', 'hindi soft melody', 'bollywood chill songs'],
        romantic: ['bollywood romantic arijit', 'hindi love songs', 'atif aslam romantic'],
        angry: ['bollywood action songs', 'hindi mass beats', 'hindi angry songs'],
        focused: ['ar rahman instrumental', 'hindi study music', 'bollywood background music'],
        party: ['bollywood party 2024', 'hindi club songs', 'bollywood dance party']
    },
    kannada: {
        happy: ['kannada happy songs', 'sandalwood upbeat', 'kannada folk dance'],
        sad: ['kannada sad melody', 'sandalwood emotional songs', 'kannada heartbreak'],
        energetic: ['kgf bgm kannada', 'kannada mass action songs', 'sandalwood power songs'],
        chill: ['mungaru male songs kannada', 'kannada soft melody', 'sandalwood chill songs'],
        romantic: ['cheluvina chittara kannada', 'kannada romantic melody', 'sandalwood love songs'],
        angry: ['kgf chapter 2 bgm', 'kannada mass bgm', 'kannada fight songs'],
        focused: ['carnatic classical kannada', 'kannada instrumental', 'kannada devotional classical'],
        party: ['naatu naatu kannada', 'kannada party songs', 'sandalwood item songs']
    }
};

// ── Parse track ───────────────────────────────────────────────────────────────
function parseTrack(track) {
    var image = '';
    if (track.album && track.album.images && track.album.images.length > 0) {
        image = track.album.images[1] ? track.album.images[1].url : track.album.images[0].url;
    }
    var artists = '';
    if (track.artists && track.artists.length > 0) {
        artists = track.artists.map(function(a) { return a.name; }).join(', ');
    }
    var ms = track.duration_ms || 0;
    var min = Math.floor(ms / 60000);
    var sec = Math.floor((ms % 60000) / 1000);
    return {
        id: track.id,
        name: track.name,
        artist: artists,
        album: track.album ? track.album.name : '',
        image: image,
        preview: track.preview_url || null,
        url: (track.external_urls && track.external_urls.spotify) ?
            track.external_urls.spotify : 'https://open.spotify.com/track/' + track.id,
        duration: min + ':' + (sec < 10 ? '0' : '') + sec,
        isMock: false
    };
}

// ── Shuffle ───────────────────────────────────────────────────────────────────
function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = a[i];
        a[i] = a[j];
        a[j] = tmp;
    }
    return a;
}

// ── Single search call ────────────────────────────────────────────────────────
async function doSearch(token, query, offset, market) {
    var url = 'https://api.spotify.com/v1/search' +
        '?q=' + encodeURIComponent(query) +
        '&type=track' +
        '&limit=10' +
        '&offset=' + (offset || 0);
    if (market) url += '&market=' + market;

    try {
        var res = await fetch(url, { headers: { 'Authorization': 'Bearer ' + token } });
        if (!res.ok) return [];
        var data = await res.json();
        if (!data.tracks || !data.tracks.items) return [];
        return data.tracks.items
            .filter(function(t) { return t && t.id && t.name; })
            .map(parseTrack);
    } catch (e) {
        console.warn('Search error:', e.message);
        return [];
    }
}

// ── MAIN EXPORT ───────────────────────────────────────────────────────────────
export async function getSongsByMood(mood, language) {
    if (!language) language = 'english';
    if (!mood) mood = 'happy';

    var moodId = (typeof mood === 'object') ? mood.id : mood;
    if (!moodId) moodId = 'happy';

    console.log('🎵 Fetching | Mood:', moodId, '| Language:', language);

    try {
        var token = await getSpotifyToken();
        var langQ = seedKeywords[language] ? seedKeywords[language] : seedKeywords.english;
        var qList = langQ[moodId] ? langQ[moodId] : langQ.happy;
        var picked = shuffle(qList).slice(0, 3);
        var offsets = [
            Math.floor(Math.random() * 15),
            Math.floor(Math.random() * 15),
            Math.floor(Math.random() * 15)
        ];

        // Fire 3 searches in parallel with market=IN
        var results = await Promise.all([
            doSearch(token, picked[0], offsets[0], 'IN'),
            doSearch(token, picked[1], offsets[1], 'IN'),
            doSearch(token, picked[2], offsets[2], 'IN')
        ]);

        var seen = {};
        var merged = [];
        for (var i = 0; i < results.length; i++) {
            for (var j = 0; j < results[i].length; j++) {
                if (!seen[results[i][j].id]) {
                    seen[results[i][j].id] = true;
                    merged.push(results[i][j]);
                }
            }
        }

        // If IN market gave too few, retry globally
        if (merged.length < 6) {
            console.log('🔄 Retrying without market...');
            var extra1 = await doSearch(token, picked[0], 0, null);
            var extra2 = await doSearch(token, picked[1], 0, null);
            for (var k = 0; k < extra1.length; k++) {
                if (!seen[extra1[k].id]) {
                    seen[extra1[k].id] = true;
                    merged.push(extra1[k]);
                }
            }
            for (var l = 0; l < extra2.length; l++) {
                if (!seen[extra2[l].id]) {
                    seen[extra2[l].id] = true;
                    merged.push(extra2[l]);
                }
            }
        }

        var final = shuffle(merged).slice(0, 12);

        // If still empty use guaranteed fallback
        if (final.length === 0) {
            console.warn('⚠️ Using fallback for', language, moodId);
            return getFallback(language, moodId);
        }

        console.log('✅ Returning', final.length, 'tracks');
        return final;

    } catch (err) {
        console.error('❌ Spotify error:', err);
        return getFallback(language, moodId);
    }
}

// ── Guaranteed fallback — 3 viral famous songs per emotion per language ───────
function getFallback(language, moodId) {

    var FALLBACK = {

        // ════════════════════════════════════════════════════════════════
        english: {
            happy: [
                { id: '2rRJrJEo19S2J82BDsQ3F7', name: 'Happy', artist: 'Pharrell Williams', album: 'Despicable Me 2', image: 'https://media.istockphoto.com/id/1133368337/vector/1902-m30-i030-n040-s-c12-795597250-casino-neon-signs-slot-machine-jackpot-banners-poker-bar.jpg?s=612x612&w=0&k=20&c=wPiyU5RMHY332J9A6PkpQ8gx4lswtXMO3Yc9IxPuBcQ=', url: 'https://open.spotify.com/track/2rRJrJEo19S2J82BDsQ3F7', duration: '3:53', isMock: false },
                { id: '0BGwAKW4u8kWOhWFflZxfl', name: 'Uptown Funk', artist: 'Mark Ronson ft. Bruno Mars', album: 'Uptown Special', image: 'https://media.istockphoto.com/id/1273305991/photo/feeling-bored-technology-can-take-care-of-that.jpg?s=612x612&w=0&k=20&c=fXi5JZUQJSTmSYmq9XgPd_yLAHF07LrcgjqyKz1GbUI=', url: 'https://open.spotify.com/track/0BGwAKW4u8kWOhWFflZxfl', duration: '4:30', isMock: false },
                { id: '2qxmye6gAegTMjLKEBoR3d', name: "Can't Stop the Feeling", artist: 'Justin Timberlake', album: 'Trolls', image: 'https://media.istockphoto.com/id/1323545391/vector/vector-colorful-emblem-music-fest-creative-set-of-alphabet-letters-and-numbers.jpg?s=612x612&w=0&k=20&c=DElWqciL9PS4FB1FYajjMbQuYhV_KidK4NCAH0iZg1M=', url: 'https://open.spotify.com/track/2qxmye6gAegTMjLKEBoR3d', duration: '3:56', isMock: false },
            ],
            sad: [
                { id: '2BgEsaKNfHUdlh97KmvFyo', name: 'Someone Like You', artist: 'Adele', album: '21', image: 'https://media.istockphoto.com/id/1969842239/photo/woman-meditation-and-yoga-in-headphones-listening-to-calm-music-holistic-exercise-and-peace.jpg?s=612x612&w=0&k=20&c=dMkpKc8lXBJabCOqkjNNMa0FK9rvQOISyb5z59mrm-g=', url: 'https://open.spotify.com/track/2BgEsaKNfHUdlh97KmvFyo', duration: '4:45', isMock: false },
                { id: '7qiZfU4dY1lWllzX7mPBI3', name: 'Fix You', artist: 'Coldplay', album: 'X&Y', image: 'https://media.istockphoto.com/id/1268155814/video/sound-engineer-moving-level-audio-mixer.avif?s=640x640&k=20&c=z--iaUaigOGez54WlhAmZ7Icc51fWT1KaW8ilw4xiuM=', url: 'https://open.spotify.com/track/7qiZfU4dY1lWllzX7mPBI3', duration: '4:55', isMock: false },
                { id: '1vnnXMrBeEWiRg3YCMCjQq', name: 'Stay With Me', artist: 'Sam Smith', album: 'In The Lonely Hour', image: 'https://media.istockphoto.com/id/1447934869/photo/brunette-young-woman-listening-music-while-resting-on-couch.jpg?s=612x612&w=0&k=20&c=l8Fv0R7BDK1r-ZwYt_YxhgrtSEsppiwvU2s4IZxcrYg=', url: 'https://open.spotify.com/track/1vnnXMrBeEWiRg3YCMCjQq', duration: '2:52', isMock: false },
            ],
            energetic: [
                { id: '0pqnGHJpmpxLKifKRmU6WP', name: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', image: 'https://media.istockphoto.com/id/1495654875/video/rear-view-of-large-group-of-people-enjoying-a-concert-festival-performance-people-in.avif?s=640x640&k=20&c=hUJB6oCugr-LujVf5btqrsJt6oYZwMQWGSiP91sEFUM=', url: 'https://open.spotify.com/track/0pqnGHJpmpxLKifKRmU6WP', duration: '3:20', isMock: false },
                { id: '698ItKASDavgwZ3WjaWjtz', name: "Don't Stop Me Now", artist: 'Queen', album: 'Jazz', image: 'https://media.istockphoto.com/id/985034496/photo/enjoying-music.jpg?s=612x612&w=0&k=20&c=kcp0zjCCOiey9e_CmlrLkVl4FyKo8uGh9TkEcb84wYg=', url: 'https://open.spotify.com/track/698ItKASDavgwZ3WjaWjtz', duration: '3:29', isMock: false },
                { id: '4jPy3l0RUwlUI9T5XHBW2m', name: 'Eye of the Tiger', artist: 'Survivor', album: 'Eye of the Tiger', image: 'https://media.istockphoto.com/id/1365087908/photo/teenager-relaxing-on-the-sofa-and-listening-to-music.jpg?s=612x612&w=0&k=20&c=0utl_MqXqLM0Y38gXoUaiNlfwuFZZ27Gdu-Nu7MfqnA=', url: 'https://open.spotify.com/track/4jPy3l0RUwlUI9T5XHBW2m', duration: '4:04', isMock: false },
            ],
            chill: [
                { id: '0u2P5u6lvoDfwTYjAADbn4', name: 'Sunflower', artist: 'Post Malone & Swae Lee', album: 'Spider-Man', image: 'https://media.istockphoto.com/id/1058251118/photo/abstract-musical-background.jpg?s=612x612&w=0&k=20&c=NveSjDw47CfuVb5L7km_oeKBGMyXLhZH8CwIrumq3jg=', url: 'https://open.spotify.com/track/0u2P5u6lvoDfwTYjAADbn4', duration: '2:38', isMock: false },
                { id: '2b8fOow8UzyDFAE27YhOZM', name: 'Redbone', artist: 'Childish Gambino', album: "Awaken, My Love!", image: 'https://media.istockphoto.com/id/1941688083/vector/waves-of-musical-notes-and-songs.jpg?s=612x612&w=0&k=20&c=H6Bdi1PY6D7Hrdj2HsCImxaMQMUXnLxGSMgG1qvQ0Q0=', url: 'https://open.spotify.com/track/2b8fOow8UzyDFAE27YhOZM', duration: '5:26', isMock: false },
                { id: '7JJmb5XwzOO8jgpou264Ml', name: 'The Less I Know The Better', artist: 'Tame Impala', album: 'Currents', image: 'https://media.istockphoto.com/id/1483833011/photo/crowd-at-a-concert-party.jpg?s=612x612&w=0&k=20&c=GEZZ93KmSs7JuF5rhuo0djPsaNM0I7BsTqvkyzMm_94=', url: 'https://open.spotify.com/track/7JJmb5XwzOO8jgpou264Ml', duration: '3:36', isMock: false },
            ],
            romantic: [
                { id: '378iszndTZAR4dH8kwsLC6', name: 'Shape of You', artist: 'Ed Sheeran', album: '÷ (Divide)', image: 'https://media.istockphoto.com/id/484259118/photo/crowd-of-audience-at-concert.jpg?s=612x612&w=0&k=20&c=k1pTgJU4fey7noWJqFUZZNK_uCtLyw4LzwKB7bN5Qhk=', url: 'https://open.spotify.com/track/378iszndTZAR4dH8kwsLC6', duration: '3:54', isMock: false },
                { id: '4VUwkH455At9kENOfzTqmF', name: 'Perfect', artist: 'Ed Sheeran', album: '÷ (Divide)', image: 'https://media.istockphoto.com/id/1458296390/vector/music-player-music-player-template-music-player-app-design-screen-vector-illustration.jpg?s=612x612&w=0&k=20&c=TsDGZp1OiHwjw63RVtY0hRmlwdYFnWBCjAm5c0-T_qc=', url: 'https://open.spotify.com/track/4VUwkH455At9kENOfzTqmF', duration: '4:23', isMock: false },
                { id: '04ZTP5KsCypmtCmQg5tH9R', name: 'Levitating', artist: 'Dua Lipa', album: 'Future Nostalgia', image: 'https://media.istockphoto.com/id/1221596090/photo/vibrational-colourful-abstracts.jpg?s=612x612&w=0&k=20&c=ws8-1X3h7jMDTHF9P0zXWvsjIFEHutbilkx_YegFyX4=', url: 'https://open.spotify.com/track/04ZTP5KsCypmtCmQg5tH9R', duration: '3:23', isMock: false },
            ],
            angry: [
                { id: '2SPEg45ZaUFJCg9GwNmRvw', name: 'Thunderstruck', artist: 'AC/DC', album: 'The Razors Edge', image: 'https://media.istockphoto.com/id/2166412804/photo/headphones-with-particles-on-neon-lighting-purple-background-minimal-music-concept.jpg?s=612x612&w=0&k=20&c=oCnU3z87qhtWECzdr_hVXB_fqcm12uCCwsU3_lZt6CU=', url: 'https://open.spotify.com/track/2SPEg45ZaUFJCg9GwNmRvw', duration: '4:52', isMock: false },
                { id: '0VjIjW4GlUZAMYd2vXMi3b', name: 'In The End', artist: 'Linkin Park', album: 'Hybrid Theory', image: 'https://media.istockphoto.com/id/1370435760/vector/cinema-and-music-background-with-filmstrips-and-treble-clef-with-sound-notes-soundtrack.jpg?s=612x612&w=0&k=20&c=-94jkZibpCWqeUOduLFw-Gf-Em-R3fbmxb49qN3G49Q=', url: 'https://open.spotify.com/track/0VjIjW4GlUZAMYd2vXMi3b', duration: '3:36', isMock: false },
                { id: '3PfIrDoz19wz7qK7tYeu62', name: 'Numb', artist: 'Linkin Park', album: 'Meteora', image: 'https://media.istockphoto.com/id/841506898/photo/enjoying-great-concert.jpg?s=612x612&w=0&k=20&c=Xp3jzTqDk9XbD5WV26tKNaig_ql2v-tafXGiMnUsJ-o=', url: 'https://open.spotify.com/track/3PfIrDoz19wz7qK7tYeu62', duration: '3:07', isMock: false },
            ],
            focused: [
                { id: '017PF4Q3l4DBUiWoXk4OWT', name: "Comptine d'un autre été", artist: 'Yann Tiersen', album: 'Amélie', image: 'https://media.istockphoto.com/id/1459467340/photo/cheerful-lovely-young-brunette-mixed-race-woman-in-casual-stylish-wear-with-headphones.jpg?s=612x612&w=0&k=20&c=TnmnCFOwhzyLVkznwN-WvbtHnsvdVQaslUMmE-uInUA=', url: 'https://open.spotify.com/track/017PF4Q3l4DBUiWoXk4OWT', duration: '2:24', isMock: false },
                { id: '68UU9oaQtMDnh6PRlW842H', name: 'River Flows in You', artist: 'Yiruma', album: 'First Love', image: 'https://media.istockphoto.com/id/165595212/vector/flying-piano-keys-vector.jpg?s=612x612&w=0&k=20&c=Cd_4Ruxj82cLWYUx2i1u7od24b_Ae9ApoBMXs4e9Y7g=', url: 'https://open.spotify.com/track/68UU9oaQtMDnh6PRlW842H', duration: '3:30', isMock: false },
                { id: '5nujrmhLynf4yMoMtj8AQF', name: 'Time', artist: 'Hans Zimmer', album: 'Inception OST', image: 'https://media.istockphoto.com/id/821475092/photo/presentation-concept.jpg?s=612x612&w=0&k=20&c=rbQo23AnKUiyvAalbPIpxiUHUYjHI3_KIUNIEcAppdM=', url: 'https://open.spotify.com/track/5nujrmhLynf4yMoMtj8AQF', duration: '4:35', isMock: false },
            ],
            party: [
                { id: '67BtfxlNbhBmCDR2L2l8qd', name: 'Watermelon Sugar', artist: 'Harry Styles', album: 'Fine Line', image: 'https://media.istockphoto.com/id/1313672268/photo/multimedia-speaker-system-with-different-speakers-hi-fi-audio-stereo-system-sound-speakers.jpg?s=612x612&w=0&k=20&c=XDDPASbGEWZlDYFprCRMGmq70FTr9zyumgpQG2PtSnQ=', url: 'https://open.spotify.com/track/67BtfxlNbhBmCDR2L2l8qd', duration: '2:54', isMock: false },
                { id: '748mdHapucXQri7IAO8yFK', name: 'Shake It Off', artist: 'Taylor Swift', album: '1989', image: 'https://media.istockphoto.com/id/1411436117/photo/the-dark-stage-shows-dark-blue-background-an-empty-dark-scene-neon-light-and-spotlights-the.jpg?s=612x612&w=0&k=20&c=76rUnkn7FUSn3AgMF6PPedMyt-Cmedlin1kdgwMdkac=', url: 'https://open.spotify.com/track/748mdHapucXQri7IAO8yFK', duration: '3:39', isMock: false },
                { id: '073ILU1C3APNRGF66VhtyA', name: 'Waterloo', artist: 'ABBA', album: 'Waterloo', image: 'https://media.istockphoto.com/id/1069137774/photo/cheering-fans-at-concert.jpg?s=612x612&w=0&k=20&c=X4MFon9cpTN9Ujtu1rDQY1KRNY2U5cH7Zl4VNaC66j0=', url: 'https://open.spotify.com/track/073ILU1C3APNRGF66VhtyA', duration: '2:45', isMock: false },
            ]
        },

        // ════════════════════════════════════════════════════════════════
        hindi: {
            happy: [
                { id: '0eLtIxPRNJfsmehITZ1qaJ', name: 'Badtameez Dil', artist: 'Shalmali Kholgade', album: 'Yeh Jawaani Hai Deewani', image: 'https://media.istockphoto.com/id/1488722387/vector/circle-sound-wave-visualization-bar-dotted-music-player-equalizer-radial-audio-signal-or.jpg?s=612x612&w=0&k=20&c=Nn8dBcxtzwj-C3qfd7cRK1kUnCJcq4bmo1T5zjuo8bY=', url: 'https://open.spotify.com/track/0eLtIxPRNJfsmehITZ1qaJ', duration: '4:01', isMock: false },
                { id: '56zZ48jdyY2oDXHVnwg5Di', name: 'London Thumakda', artist: 'Labh Janjua', album: 'Queen', image: 'https://media.istockphoto.com/id/2150999953/photo/cute-female-in-headphones-smiling-and-showing-rock-gesture-while-holding-smartphone-with.jpg?s=612x612&w=0&k=20&c=yVtmZsk_gwL9jyVkDp2n0ZGkjl56rsYfaPPfC87rG-c=', url: 'https://open.spotify.com/track/56zZ48jdyY2oDXHVnwg5Di', duration: '3:29', isMock: false },
                { id: '2rOnSn2piaqLAlYjtfUBlY', name: 'Gallan Goodiyaan', artist: 'Various Artists', album: 'Dil Dhadakne Do', image: 'https://media.istockphoto.com/id/1329410603/photo/large-group-of-people-at-a-concert-party.jpg?s=612x612&w=0&k=20&c=l6wVs8ljbWD_6c6_Z9QG7vKwrEQvKnYxeyOjA-KmQkk=', url: 'https://open.spotify.com/track/2rOnSn2piaqLAlYjtfUBlY', duration: '5:19', isMock: false },
            ],
            sad: [
                { id: '3hkC9EHFZNQPXrtl8WPHnX', name: 'Tum Hi Ho', artist: 'Arijit Singh', album: 'Aashiqui 2', image: 'https://media.istockphoto.com/id/1386863977/photo/energetic-caucasian-young-woman-girl-dancing-singing-listening-to-the-music-podcast-song.jpg?s=612x612&w=0&k=20&c=Ax-AQHZsiLkquBclTQbxxvaWB-RopXJznlZHS71_fRE=', url: 'https://open.spotify.com/track/3hkC9EHFZNQPXrtl8WPHnX', duration: '4:22', isMock: false },
                { id: '2PvaburAUlhNHxVhw5lvOq', name: 'Channa Mereya', artist: 'Arijit Singh', album: 'Ae Dil Hai Mushkil', image: 'https://media.istockphoto.com/id/165793724/vector/music-dandelion-background.jpg?s=612x612&w=0&k=20&c=9Wn-sfIBibh1FYvW0kk93I7cWnTCveXRVmdaDFm59cc=', url: 'https://open.spotify.com/track/2PvaburAUlhNHxVhw5lvOq', duration: '4:49', isMock: false },
                { id: '5G7pZ8G8NFvS1MQ9H4L7dC', name: 'Agar Tum Saath Ho', artist: 'Arijit Singh', album: 'Tamasha', image: 'https://media.istockphoto.com/id/2161855064/vector/3d-collection-of-home-entertainment-icon-entertainment-movie-and-music-equipment-concept.jpg?s=612x612&w=0&k=20&c=WJpygGdFUYxefERqC2xAAvXQN1cLBP3v3stMYmsT6cM=', url: 'https://open.spotify.com/track/5G7pZ8G8NFvS1MQ9H4L7dC', duration: '5:42', isMock: false },
            ],
            energetic: [
                { id: '1y1rQTkWmrZdJmjwuK07GC', name: 'Jai Ho', artist: 'A.R. Rahman', album: 'Slumdog Millionaire', image: 'https://media.istockphoto.com/id/2195721465/photo/mid-adult-woman-skateboarding.jpg?s=612x612&w=0&k=20&c=VR9eAzWGBtm7M37pdKRNYxABJwmfD_rma90cuYtdA9k=', url: 'https://open.spotify.com/track/1y1rQTkWmrZdJmjwuK07GC', duration: '5:25', isMock: false },
                { id: '4bD9z9qa4qg9BhryvYWB7c', name: 'Dhoom Machale', artist: 'Sunidhi Chauhan', album: 'Dhoom', image: 'https://media.istockphoto.com/id/1163326338/photo/young-couple-dancing-at-music-festival.jpg?s=612x612&w=0&k=20&c=3SccOyWPBmdKZAWM74kfkUKdI3S15eLbRdGdrGQmZFM=', url: 'https://open.spotify.com/track/4bD9z9qa4qg9BhryvYWB7c', duration: '4:29', isMock: false },
                { id: '6k3XXCE1ZzwevQlxf8dNaw', name: 'Zinda', artist: 'Siddharth Mahadevan', album: 'Bhaag Milkha Bhaag', image: 'https://media.istockphoto.com/id/465732100/photo/african-jazz-musician-playing-the-saxophone.jpg?s=612x612&w=0&k=20&c=hCw5oibcUVJYSHqAWJQnD3AHpPATEdCZoA4TS8qqkng=', url: 'https://open.spotify.com/track/6k3XXCE1ZzwevQlxf8dNaw', duration: '4:51', isMock: false },
            ],
            chill: [
                { id: '2Fv2injs4qAm8mJBGaxVKU', name: 'Iktara', artist: 'Kavita Seth', album: 'Wake Up Sid', image: 'https://media.istockphoto.com/id/1481649924/vector/media-music-player-interface-isolated-on-white-background-multimedia-frame-template-mockup.jpg?s=612x612&w=0&k=20&c=m1tqjE3lykDdPwqWbaF63s340vhmjhTNGWZVRbl7ccM=', url: 'https://open.spotify.com/track/2Fv2injs4qAm8mJBGaxVKU', duration: '3:57', isMock: false },
                { id: '6TGX01ExmdHyOG72fqUU3Q', name: 'Kun Faya Kun', artist: 'A.R. Rahman', album: 'Rockstar', image: 'https://media.istockphoto.com/id/1020227856/photo/empty-concert-stage-on-music-festival-instruments-silhouettes.jpg?s=612x612&w=0&k=20&c=p1Fd5SV27zTvumgkeXbFD0xQXDZdg9ooIKw0U1SfZxI=', url: 'https://open.spotify.com/track/6TGX01ExmdHyOG72fqUU3Q', duration: '7:52', isMock: false },
                { id: '0loZn1c5heXie7OAtvK6nH', name: 'Tum Se Hi', artist: 'Mohit Chauhan', album: 'Jab We Met', image: 'https://media.istockphoto.com/id/947830458/vector/music-background-with-notes-and-watercolor-texture.jpg?s=612x612&w=0&k=20&c=p9u_IlWkQRnlNmElUu8Pzs4Sso7aFOqaJH5EL7GYIhw=', url: 'https://open.spotify.com/track/0loZn1c5heXie7OAtvK6nH', duration: '5:04', isMock: false },
            ],
            romantic: [
                { id: '4OEBP1iwGmLtcM8UKRLm80', name: 'Kesariya', artist: 'Arijit Singh', album: 'Brahmastra', image: 'https://media.istockphoto.com/id/1028225034/vector/colorful-human-brain-with-music-notes-and-instruments.jpg?s=612x612&w=0&k=20&c=eE3d26VCnfRYvfazpoaprpmtLqzW-Tl7kfQNTKN7jZ0=', url: 'https://open.spotify.com/track/4OEBP1iwGmLtcM8UKRLm80', duration: '4:28', isMock: false },
                { id: '0tgwvpBXcw7GURJRqBnc4g', name: 'Raataan Lambiyan', artist: 'Jubin Nautiyal', album: 'Shershaah', image: 'https://media.istockphoto.com/id/637773896/photo/thats-some-smooth-sound.jpg?s=612x612&w=0&k=20&c=S7nIMSncJs_tw3OgaH42-aS5OEZqphyyJ66mozjSrEs=', url: 'https://open.spotify.com/track/0tgwvpBXcw7GURJRqBnc4g', duration: '3:23', isMock: false },
                { id: '4OGocHpMdz9Uyp6vmifqfO', name: 'Tujhe Kitna Chahne Lage', artist: 'Arijit Singh', album: 'Kabir Singh', image: 'https://media.istockphoto.com/id/2198684492/photo/woman-meditating-listening-audiobook-with-headphone.jpg?s=612x612&w=0&k=20&c=8WTqLuAZo_YQQSldwrQM-jyLlhAJmwIclXqJrEDLEjY=', url: 'https://open.spotify.com/track/4OGocHpMdz9Uyp6vmifqfO', duration: '4:31', isMock: false },
            ],
            angry: [
                { id: '6gwnKOvdBKkTU4CQ7KpIAu', name: 'Sadda Haq', artist: 'Mohit Chauhan', album: 'Rockstar', image: 'https://media.istockphoto.com/id/184978684/photo/love-song.jpg?s=612x612&w=0&k=20&c=4M_ZvioFfQphcgCOdqN0AC0Ffv24U9JQ6ouJlbuah2M=', url: 'https://open.spotify.com/track/6gwnKOvdBKkTU4CQ7KpIAu', duration: '5:10', isMock: false },
                { id: '0lj4lRz7YYrN8vtNkxnrx7', name: 'Bulleya', artist: 'Amit Mishra', album: 'Ae Dil Hai Mushkil', image: 'https://media.istockphoto.com/id/665333690/vector/vector-techno-background-with-crcular-sound-vibration-resonance-pulse-cardiogram.jpg?s=612x612&w=0&k=20&c=VQho5NjBkKfTZihzJXTZfWXyYkcLPoOxB0S2_jGcLAM=', url: 'https://open.spotify.com/track/0lj4lRz7YYrN8vtNkxnrx7', duration: '5:06', isMock: false },
                { id: '7sS9Z9dKAIWLigrzxdGrTt', name: 'Kar Har Maidaan Fateh', artist: 'Sukhwinder Singh', album: 'Sanju', image: 'https://media.istockphoto.com/id/1250533409/photo/hand-writing-music-notes-on-a-score-on-blackboard-with-white-chalk-musical-composition-or.jpg?s=612x612&w=0&k=20&c=iXRncBx_IC4XsqQ1SPne0DNQmPssLooB06E3_ik8EoU=', url: 'https://open.spotify.com/track/7sS9Z9dKAIWLigrzxdGrTt', duration: '4:51', isMock: false },
            ],
            focused: [
                { id: '5HY1pCLXAlq5A0G6WR5vvS', name: 'Chaiyya Chaiyya', artist: 'Sukhwinder Singh', album: 'Dil Se', image: 'https://media.istockphoto.com/id/828569524/vector/music-note.jpg?s=612x612&w=0&k=20&c=ZTk_pn4nAWDfZV5rSPADy29lg1rJJlKcT1HzpPJfrig=', url: 'https://open.spotify.com/track/5HY1pCLXAlq5A0G6WR5vvS', duration: '7:23', isMock: false },
                { id: '0ZyJDDqBjI0rDnn31qHgbg', name: 'Tere Bina', artist: 'A.R. Rahman', album: 'Guru', image: 'https://media.istockphoto.com/id/508316218/photo/love-listening-to-music.jpg?s=612x612&w=0&k=20&c=FeEztChztcqa6VVqYXQ7WWOtfWvtlu_zWGCwW37e8Fs=', url: 'https://open.spotify.com/track/0ZyJDDqBjI0rDnn31qHgbg', duration: '5:29', isMock: false },
                { id: '7txLCGOXyDlDXTjtR1Sk4v', name: 'Luka Chuppi', artist: 'Lata Mangeshkar', album: 'Rang De Basanti', image: 'https://media.istockphoto.com/id/1489238048/photo/large-group-of-people-at-a-concert-party.jpg?s=612x612&w=0&k=20&c=Cn_HyZH-rmVJ_v0eWEX_dnn_CmA9hHHbR73lYh6-Mdo=', url: 'https://open.spotify.com/track/7txLCGOXyDlDXTjtR1Sk4v', duration: '5:14', isMock: false },
            ],
            party: [
                { id: '0l6g8Z8mqGbGXFOjigYetD', name: 'Saturday Saturday', artist: 'Indeep Bakshi', album: 'Humpty Sharma Ki Dulhania', image: 'https://media.istockphoto.com/id/1191407748/photo/dj-mixing-outdoor-at-new-year-party-festival-with-crowd-of-people-in-background-nightlife.jpg?s=612x612&w=0&k=20&c=RkvVXT4TGEJ4QDSRYrwLJu_tOyT6ALVs97l1CnW7RF0=', url: 'https://open.spotify.com/track/0l6g8Z8mqGbGXFOjigYetD', duration: '3:52', isMock: false },
                { id: '0tpwqQhdfJXRcUDSNRjb9O', name: 'Lungi Dance', artist: 'Yo Yo Honey Singh', album: 'Chennai Express', image: 'https://media.istockphoto.com/id/1285373356/photo/sport-background-winter-blue-ice-floor-texture-and-mist-snow-and-ice-background-empty-ice.jpg?s=612x612&w=0&k=20&c=r-akuvsiR2KyJ9ujyt4CkA6BkKwspG7tgVUl6dsnSLE=', url: 'https://open.spotify.com/track/0tpwqQhdfJXRcUDSNRjb9O', duration: '3:48', isMock: false },
                { id: '6HDBzDFSDYSmKzadobMr7e', name: 'Balam Pichkari', artist: 'Shalmali Kholgade', album: 'Yeh Jawaani Hai Deewani', image: 'https://media.istockphoto.com/id/1279654034/photo/studio-microphone-and-pop-shield-on-mic-in-the-empty-recording-studio-with-copy-space.jpg?s=612x612&w=0&k=20&c=hoYDQnNkbwHr4fXKz1eRyxTAXwGZeNvBEKBLqpX-DLg=', url: 'https://open.spotify.com/track/6HDBzDFSDYSmKzadobMr7e', duration: '4:20', isMock: false },
            ]
        },

        // ════════════════════════════════════════════════════════════════
        kannada: {
            happy: [
                { id: '0cj1s2awkWHo0dbx9J0jQf', name: 'Bombe Helutaithe', artist: 'Vijay Prakash', album: 'Mugulu Nage', image: 'https://media.istockphoto.com/id/2206585832/vector/music-notes-clef-musical-with-sheet-waves-vector-illustration-melody-neon-design-background.jpg?s=612x612&w=0&k=20&c=QRQxj0OLy7n1MiwCunYYiyTtim6hW-kIfBtOOnPspMY=', url: 'https://open.spotify.com/track/0cj1s2awkWHo0dbx9J0jQf', duration: '4:12', isMock: false },
                { id: '5fBFFVVscadMpzVYST82Y1', name: 'Naatu Naatu', artist: 'Rahul Sipligunj', album: 'RRR', image: 'https://media.istockphoto.com/id/1451776362/photo/microphone-in-a-professional-recording-or-radio-studio.jpg?s=612x612&w=0&k=20&c=r_mAh9ELEAgiTbqhxR7l2s7J-lJybFEm4Cweydg3bUg=', url: 'https://open.spotify.com/track/5fBFFVVscadMpzVYST82Y1', duration: '3:35', isMock: false },
                { id: '1K7nWdrkvcPIAdYva1Flto', name: 'Jogida Sara Sara', artist: 'Various Artists', album: 'Kannada Folk', image: 'https://media.istockphoto.com/id/1412634290/photo/take-relaxation-with-you.jpg?s=612x612&w=0&k=20&c=yM7rh77u3hp87MfvRCRjopmupgbEkkvTcQMNQ_-XKBU=', url: 'https://open.spotify.com/track/1K7nWdrkvcPIAdYva1Flto', duration: '4:22', isMock: false },
            ],
            sad: [
                { id: '2qmNC69f16NBirbkDdFslM', name: 'Ee Hrudaya Ninna Nodi', artist: 'Sonu Nigam', album: 'Kannada Hits', image: 'https://media.istockphoto.com/id/1174207130/photo/wall-of-retro-vintage-style-music-sound-speakers.jpg?s=612x612&w=0&k=20&c=QKlC4_uHdakDr4XsuEOnuIke4a5gZWwsAkBtF1qTNiU=', url: 'https://open.spotify.com/track/2qmNC69f16NBirbkDdFslM', duration: '4:45', isMock: false },
                { id: '2JyNaNTMSNQiMEP6Ov8tE0', name: 'Nee Snehadinda Kare', artist: 'S.P. Balasubrahmanyam', album: 'Samsara Nauka', image: 'https://media.istockphoto.com/id/1138180728/vector/vector-of-a-smart-phone-and-headphones.jpg?s=612x612&w=0&k=20&c=XKUfukfHOaBOBIcvwBCOsJ9wPJYtgCcAaCRzDFt7kks=', url: 'https://open.spotify.com/track/2JyNaNTMSNQiMEP6Ov8tE0', duration: '4:55', isMock: false },
                { id: '6MHhYxrDyhQXbymQxTHTPF', name: 'Neene Neene', artist: 'Vijay Prakash', album: 'Kannada Songs', image: 'https://media.istockphoto.com/id/1475429370/vector/make-some-noise-hand-drawn-black-and-white-musical-loudspeakers.jpg?s=612x612&w=0&k=20&c=6bmDgFi3Tk3xhrW5DJZW2uy2QdVV2kIfXc30eOybv6Q=', url: 'https://open.spotify.com/track/6MHhYxrDyhQXbymQxTHTPF', duration: '4:38', isMock: false },
            ],
            energetic: [
                { id: '4ZtFzvRUy32TeWJz0dhjft', name: 'KGF Theme', artist: 'Ravi Basrur', album: 'KGF Chapter 1', image: 'https://media.istockphoto.com/id/1129342275/photo/enjoying-his-favorite-music.jpg?s=612x612&w=0&k=20&c=_ZQGnCMOJNB1AplPnmzu8wQbpetH-n5wX8Ex3TD4YRI=', url: 'https://open.spotify.com/track/4ZtFzvRUy32TeWJz0dhjft', duration: '2:48', isMock: false },
                { id: '555NYWQ1PbmLJiTW6XFwtr', name: 'Pogaru Title Track', artist: 'Charan Raj', album: 'Pogaru', image: 'https://media.istockphoto.com/id/1413582467/photo/african-little-boy-playing-violin-at-home.jpg?s=612x612&w=0&k=20&c=iac3ufAVxzYj_PGh1BTye7LmejQaO-WAw3sYEIHKPS0=', url: 'https://open.spotify.com/track/555NYWQ1PbmLJiTW6XFwtr', duration: '3:58', isMock: false },
                { id: '4ve9p2wRIRnwM7bbFHmtZG', name: 'Tagaru Title Track', artist: 'V Harikrishna', album: 'Tagaru', image: 'https://media.istockphoto.com/id/1263901830/photo/excited-young-woman-dancing-and-listening-to-the-music-after-work.jpg?s=612x612&w=0&k=20&c=f1WKdClQ3Zjefr5meyDLEqxvl__xAMdZECkC13UCoHw=', url: 'https://open.spotify.com/track/4ve9p2wRIRnwM7bbFHmtZG', duration: '3:20', isMock: false },
            ],
            chill: [
                { id: '1BRYKcYyIHWJA4f4lBrbLK', name: 'Yaare Koogadali', artist: 'Vijay Prakash', album: 'Mungaru Male', image: 'https://media.istockphoto.com/id/1203754644/vector/gold-light-music-note-on-blue-background.jpg?s=612x612&w=0&k=20&c=OjEyJJTJXYRLUSyBw0Jqd6oSU7fhXv7QRkHIZd0t_-4=', url: 'https://open.spotify.com/track/1BRYKcYyIHWJA4f4lBrbLK', duration: '4:30', isMock: false },
                { id: '1OS2nJZi1km6SKVANJRWXB', name: 'Kanasemba Kudureyaneri', artist: 'Rajkumar', album: 'Nagara Haavu', image: 'https://media.istockphoto.com/id/1394263795/photo/beautiful-latino-woman-at-home.jpg?s=612x612&w=0&k=20&c=GHjVMSDgfUcZnSBpNOqRMjHAoyyIfuwbBzKErepo6N4=', url: 'https://open.spotify.com/track/1OS2nJZi1km6SKVANJRWXB', duration: '4:48', isMock: false },
                { id: '7x5TjoSag3Q3EwLRyrlxrT', name: 'Nodi Swamy Navirode Hige', artist: 'Rajkumar', album: 'Kasturi Nivasa', image: 'https://media.istockphoto.com/id/894058154/photo/musical-instruments.jpg?s=612x612&w=0&k=20&c=uB0TFyqeY1wu1BPyH2EB7NMoOCaSb86pk7YNQ5QVCGQ=', url: 'https://open.spotify.com/track/7x5TjoSag3Q3EwLRyrlxrT', duration: '4:15', isMock: false },
            ],
            romantic: [
                { id: '0Laa88sAVEgn4EdGhmH3vr', name: 'Cheluvina Chittara', artist: 'Rajesh Krishnan', album: 'Cheluvina Chittara', image: 'https://media.istockphoto.com/id/540099260/photo/musical-notes-background.jpg?s=612x612&w=0&k=20&c=UegWmtrKjVNeWz5fnm6mxU9oeQ4pThhAb7cQetXKRqM=', url: 'https://open.spotify.com/track/0Laa88sAVEgn4EdGhmH3vr', duration: '5:02', isMock: false },
                { id: '30dqGIJ2ehDhTIKpuoqp8i', name: 'Yaare Koogadali', artist: 'Vijay Prakash', album: 'Mungaru Male', image: 'https://media.istockphoto.com/id/958364166/photo/girl-in-headphones-listening-to-music-in-the-city-at-sunset.jpg?s=612x612&w=0&k=20&c=zj7pvuKlXPdPSoNtcLJuqLPJSey4c3yoKAHGnrqWhLY=', url: 'https://open.spotify.com/track/30dqGIJ2ehDhTIKpuoqp8i', duration: '4:30', isMock: false },
                { id: '2Eopfho53HSNMipECCJC8E', name: 'Preethse', artist: 'S.P. Balasubrahmanyam', album: 'Preethse', image: 'https://media.istockphoto.com/id/1294500868/photo/relaxed-woman-listening-to-music-with-headphones-at-home.jpg?s=612x612&w=0&k=20&c=y3alC3QT5EU5NdJZVTi8mTxS0uXI0mbDDwqhsXOjNGg=', url: 'https://open.spotify.com/track/2Eopfho53HSNMipECCJC8E', duration: '5:18', isMock: false },
            ],
            angry: [
                { id: '7tVc9IzwmjngfnDhrYIEuO', name: 'KGF Chapter 2 Theme', artist: 'Ravi Basrur', album: 'KGF Chapter 2', image: 'https://media.istockphoto.com/id/1076840920/vector/music-background.jpg?s=612x612&w=0&k=20&c=music', url: 'https://open.spotify.com/track/7tVc9IzwmjngfnDhrYIEuO', duration: '2:55', isMock: false },
                { id: '1ChoCWcQhBvqhS6tGwGui9', name: 'Tagaru Fight BGM', artist: 'V Harikrishna', album: 'Tagaru', image: 'https://media.istockphoto.com/id/1280339057/photo/young-woman-relaxing-at-home-and-listening-music.jpg?s=612x612&w=0&k=20&c=mquca3mlGfnvqEx-YoXKwMnsGIbjLtsFyO1YM1p_u9o=', url: 'https://open.spotify.com/track/1ChoCWcQhBvqhS6tGwGui9', duration: '2:48', isMock: false },
                { id: '3KvDoaerZlCURvdqfnXN3R', name: 'Pogaru BGM', artist: 'Charan Raj', album: 'Pogaru', image: 'https://media.istockphoto.com/id/1292092283/vector/abstract-art-composition-with-various-geometric-shapes-objects-and-musical-instruments.jpg?s=612x612&w=0&k=20&c=kQn0vsfJwKVUPAqEgL6FOONdWr-rlgMASeAt3Dms-14=', url: 'https://open.spotify.com/track/3KvDoaerZlCURvdqfnXN3R', duration: '3:15', isMock: false },
            ],
            focused: [
                { id: '0r1o5M2s1hvF3xVcC3Ejr7', name: 'Carnatic Classical', artist: 'M.S. Subbulakshmi', album: 'Carnatic Classics', image: 'https://media.istockphoto.com/id/2183395283/vector/musical-notes-pattern-line-decorative-element-for-different-holidays-musical-border-line.jpg?s=612x612&w=0&k=20&c=P_qXgu-QzZi2aTU4A6yeN5D0ZkKWhyuePn5BC9frPr8=', url: 'https://open.spotify.com/track/0r1o5M2s1hvF3xVcC3Ejr7', duration: '3:10', isMock: false },
                { id: '42b7EsPXDJIUn5W5zQPUsX', name: 'Veena Instrumental', artist: 'Various Artists', album: 'Carnatic Veena', image: 'https://media.istockphoto.com/id/1297013252/photo/music-player-on-mobile-phone-with-earphones.jpg?s=612x612&w=0&k=20&c=Y56aq0uvPe8UTYtnMzjHBNQY2WjGERO5iYta1-WwQU8=', url: 'https://open.spotify.com/track/42b7EsPXDJIUn5W5zQPUsX', duration: '7:30', isMock: false },
                { id: '4eNWs3iQPOLxNCBQ2EQw5t', name: 'Naatu Naatu Slow Piano', artist: 'M.M. Keeravani', album: 'RRR Instrumental', image: 'https://media.istockphoto.com/id/1471448614/photo/crowd-of-people-dancing-at-a-music-show-in-barcelona-during-the-summer-of-2022.jpg?s=612x612&w=0&k=20&c=FpGZq6p-1Gqx1JHN-mgapyQhLlvtNGr2M-hxm7mSvt0=', url: 'https://open.spotify.com/track/4eNWs3iQPOLxNCBQ2EQw5t', duration: '5:02', isMock: false },
            ],
            party: [
                { id: '4IHbrqXdqX28d7R82u7gDk', name: 'Naatu Naatu', artist: 'Rahul Sipligunj', album: 'RRR', image: 'https://media.istockphoto.com/id/685111998/photo/young-girl-dancing-to-the-music.jpg?s=612x612&w=0&k=20&c=XA8XG5Fyge1eR-69FeRbXwIj7mVgnhrTLDb9TJhxb24=', url: 'https://open.spotify.com/track/4IHbrqXdqX28d7R82u7gDk', duration: '3:35', isMock: false },
                { id: '74GfemUCGHszmphlAjwQcr', name: 'Halli Halli', artist: 'Vijay Prakash', album: 'Kantara', image: 'https://media.istockphoto.com/id/1219865150/photo/future-artificial-intelligence-robot-and-cyborg.jpg?s=612x612&w=0&k=20&c=cHxN5MPPRUcaIvOrcfLbtEXcPWXnoMlltTaE5lLvjmE=', url: 'https://open.spotify.com/track/74GfemUCGHszmphlAjwQcr', duration: '3:48', isMock: false },
                { id: '2GhAqOFpLoAzJTBaCBF2aY', name: 'Pogaru Dance Number', artist: 'Charan Raj', album: 'Pogaru', image: 'https://media.istockphoto.com/id/1176100626/vector/sound-waves-motion-sound-wave-abstract-background.jpg?s=612x612&w=0&k=20&c=EypnQvOtttmj_5JCKkcWy_ul0mS1g3j6md9zamNpmRA=', url: 'https://open.spotify.com/track/2GhAqOFpLoAzJTBaCBF2aY', duration: '3:28', isMock: false },
            ]
        }
    };
    var lang = FALLBACK[language] ? FALLBACK[language] : FALLBACK.english;
    var result = lang[moodId] ? lang[moodId] : lang.happy;

    // Add isMock:false and preview:null to all
    return result.map(function(s) {
        return {
            id: s.id,
            name: s.name,
            artist: s.artist,
            album: s.album,
            image: s.image,
            preview: null,
            url: s.url,
            duration: s.duration,
            isMock: false
        };
    });
}