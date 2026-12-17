// All cache keys belong to this Pages project, even on a shared github.io origin.
const scope = self.registration.scope;
const url = path => new URL(path, scope).href;
const shell = {"index.html":"rsh/xWWje+SeCQVmZEb8vW8bMu1nM34PjExKbd9oqb0=","web/game.css?v=ca2e046f0a174480":"yi4EbwoXRIBeHwpc1AW+HQJoR7Jkk29BmZKX1knc5v0=","web/game.js?v=4d5d7596163f6bec":"TV11lhY/a+zRPkAQHsss3HiMyhWcqpKmTQzt/NuD6qM=","manifest.webmanifest":"cWEWWvSgcRvqEFSWDJ0IjFb4ql1jMvE/IKPat6DxlM8=","assets/icon-192.png":"CS+8kYIuMSzHbddcFI1PgN60n9HJe+2C8TOpDD3IfXM=","assets/icon-512.png":"c1IFec37RHRSmh6VvCbSlr5MHutx7Ymk4TKNc2KAyMw="};
const artwork = {"assets/saki.avif":"dDlaZZl5tVwj0cYLCfRUCj3fW2F085Y8en39XY4VxJM=","assets/saki-mini.webp":"4gkvtRpgS3VuGGahrB4ZvjPmufok2KOtXWRBxrc46n8=","assets/nodoka.avif":"v7LGM9hKfbBnBFEUC3V+fihoOGncqSjb8RarP37fR4U=","assets/nodoka-mini.webp":"zCW8LTObUgLw3yNueI24gd4WsFjsqa6nL3fbG1NCgVM=","assets/yuuki.avif":"C5vgPFN0N5qEoRnN0IlRYvISGQFc5KYbDFcKi30dvuo=","assets/yuuki-mini.webp":"01IYbhAZWXo6W+5c2it1xaijJxIV4RWZFOi8tj4tqrE=","assets/koromo.avif":"9ajfi+qrD7Zdk1kNSItA1UTET2B5Rwl1M/vBDRPo3oE=","assets/koromo-mini.webp":"/EWLOgb9nS4pHuPIQR1ms8s0kvymT/wSmwGnPcDLpdI=","assets/hisa.avif":"yUffUDPceCT39RZZFYRGtKkucsxHyKxrMxJBikJcW28=","assets/hisa-mini.webp":"/8XApm4NBHDN1pCEnFuO/VWKtKB6kxydJv237fyfu9I=","assets/mako.avif":"tQbPYjj3IiPDoQM2grzjHZ2Hc37F0Un0465sZhHnWtY=","assets/mako-mini.webp":"KZoLTDnMdozq30RXSlw+vipGA/c/KO4SeNP76fVALLM=","assets/mihoko.avif":"h+g9KAc9j867WbORxOXeloBimXRW/TakLOWs+1A9PVE=","assets/mihoko-mini.webp":"h1jwtb8WE+5Z47L1Q0gqliSBv3BvKFgH87OVRnY6o8o=","assets/kana.avif":"QVdEFRLUt/rmlEkQxopzAuLjRFhkkpYYUWPJoJA0M/E=","assets/kana-mini.webp":"dPtbs3CK+17R4pCW34b7H09xsheaWGAwY5ZotnCp5eQ=","assets/shizuno.avif":"cWtEJKEWXOBE/UMdYeEZR52lmQfu4VZWW2qJ0d43m+A=","assets/shizuno-mini.webp":"3GiNYFoEGoiWtuPzzMvJxJfBpTRsrhZdaIg3ztMDQ18=","assets/ako.avif":"tSBDcKCqV3wQ/lRwNNLkPjPCuxKnkfqnCG5/Z0JtYGs=","assets/ako-mini.webp":"WHlrQw/G46HR1ASOvoYffTE8y9Sf7dbsX9XX3Q2vBMU=","assets/kuro.avif":"BrucvrByTDZZRCdu9Xlo18+Uq0qASQjhgL82BGbN6iw=","assets/kuro-mini.webp":"4t8NuC9I13wkoweTqxCMF4FLhIh77KoapbrDzBb+avQ=","assets/yuu.avif":"gHviHY7Oc3zuYKXU7YjbEYg88ZDlS3K8TnuBAeH1BGQ=","assets/yuu-mini.webp":"bvbY3sMJKGLPwTPLNc+I+paESHdH+3Fwi3XnyDR90hs=","assets/teru.avif":"oxhqhB+ICEw8UO+hfBaYQ7+KOZr1hIan0E6sFuMCLn0=","assets/teru-mini.webp":"1MgEZfzTkaSjG9FoB6y36S2tAWjQNalWiKeCxOFo9As=","assets/sumire.avif":"Wlixawy/NgTtF6g/wBdCSRjyr7GX+sPPwxCa3lJmvis=","assets/sumire-mini.webp":"gEniyfLFI0zPT44k5OVb+7VjiO/ZLSFc9rAHTVPfpP0=","assets/toki.avif":"YXJ0PEqpZZmH/h6lDDQ5eyF2nqYQmStofZotjMK9QWk=","assets/toki-mini.webp":"Hnl5qr/dxX6vgTAHuSNDn/ZwNFNqOPMguu2JE90MnqQ=","assets/ryuuka.avif":"FrAgTqdU0s65vd6hYxi+w3iOJrAcjKtYJ4JPF0WM5RM=","assets/ryuuka-mini.webp":"SGQnXa7k7dImofWQMdk2/WHyHxPuZjNfWnCIDagMAnE=","assets/touka.avif":"H+FI+wOw12MfulNgnFcVrjW0qA3bJ0jY+sKXslr54sE=","assets/touka-mini.webp":"NW1hi03jRYy/MXKjpcnqcQGiXG2EIJmn4EN+SFaBqco=","assets/momoko.avif":"ZbrHnvN58Tg53+5QyuQPPsz6tUUkCvBfZFDjc6a0pHA=","assets/momoko-mini.webp":"8QR9GTjXXjX1sLxEkRueY6yjCZBYdbI5QVrSm99Z1cQ=","assets/yumi.avif":"6o5A8bFgYDoyJMwas1TWAiEanRHCSV5bD1l3kdp2hy0=","assets/yumi-mini.webp":"OfdPceToPSO/Rig8lEAB89C7wO7CaCRfjYzqJiwuq+c=","assets/jun.avif":"PSwOwoz0ERf3AKvKZXuKEN65j72cWovtujaqnHHg3K0=","assets/jun-mini.webp":"HgLJO/ENPrEumZyzKyEzustSrVwUxP4tC/vkwwBKx6k=","assets/komaki.avif":"FXJJzOYYAwA+ANFholcmaVwS56bC5t1Womo/1iHiTog=","assets/komaki-mini.webp":"5O1q9gNHoHWGnwNBVz3foOQ8wDbAbaltZGFi/asohYg=","assets/tomoe.avif":"BC85qdSbZBuGbiZa6O8x2VMbWll4YTxZs5RxNnfO22o=","assets/tomoe-mini.webp":"6jTebkHduF8Os04gU41bCz8etzyeX/oEmnmX9hcTaPE=","assets/haru.avif":"DCDyA6OvIST+0W80pQdVurHPzcSbcRoccdVfoRP2+NA=","assets/haru-mini.webp":"6axIX2lSixLiBZONqN6YMnmgEYeVUt0zsNOKGs2Kv9A=","assets/hatsumi.avif":"YURUc+c196s2WiXf398J7xVi2VwdIyjnl3rGG4oUEYI=","assets/hatsumi-mini.webp":"9Vhlytq75AUI9bi7kbGLpznO0WOv98jCMQ5p+ipjaL4=","assets/kasumi.avif":"8Vrk6yziYWX7AH08uSQr9TIhwG2uCNjAQ2wcQTMdTdY=","assets/kasumi-mini.webp":"qLaZkpNGtXx/3tm7CFn0uf3B4p8uU6ZncjUSO1Sim9E=","assets/arata.avif":"57ZjUcASMnE+8NZtm4cwWIICR3e/A39Ggau5QfncliM=","assets/arata-mini.webp":"dUhmqdYSazvLBA6QJ3cDTbFrTafE3u6R6RJp3qxWGe4=","assets/sera.avif":"ICfZiFKwyoLrYPotwyCk6lrE+jqrv/iR+JCrdnP0nxQ=","assets/sera-mini.webp":"LzKXM4sr3TGND33sf/L7YP39FibihKIaPF3VYn5k5G0=","assets/awai.avif":"E7PuEXjGUWrH7veHKcPREziiEUXmartN+R4BO1hJx2U=","assets/awai-mini.webp":"9ebxLLA4HeMUa9tUhYwkVpOr8iKxqo0tvRLtRASIkls=","assets/suzu.avif":"1Hb71LNqX8RY+kgBt/f1XVibyIqVRwcdWy/heaEd4qg=","assets/suzu-mini.webp":"q/zNlRA9RLv35Wfi6C9rqeYi+H/UBP/OzJmia124TFk=","assets/yuuko.avif":"hp3L4NdMwBWHj7+KcTgCx/M9lg8vHVu5E8/mOc3jkYo=","assets/yuuko-mini.webp":"dWTQAn+Z9HL8bK/KQ8+8DlE4eMR8Sup3ND5UF2x9zgE=","assets/hiroe.avif":"q2ERBk56+z9cIrxmPH7iPaMlxKlz/XsWUfX1/y/PMBQ=","assets/hiroe-mini.webp":"+s3NanpgrMZwW+PFQ5YBLQ+hrk0dXbezF00u2zHN1QI=","assets/kinue.avif":"HElPc2qSQ/x5A4zKQ9HpRGZaWNhcd/41kRtgCnXrc7I=","assets/kinue-mini.webp":"8yhFlHEuW/wuvHj6uauBx4IwcrtfymOj67hzcEKS+RI=","assets/kyouko.avif":"cM43d10+07Oe7r/6YVxu6grEULxLk3montxJlFOWTL0=","assets/kyouko-mini.webp":"mKquf2g3S/Ld6ztiU1URrsheK84gqDZVChP1jGFkxdY=","assets/shiromi.avif":"GQa3q9yLr5Z3I78QABDPUFPA6AI+wzGaDCdQvlyT7do=","assets/shiromi-mini.webp":"el7kSghleaPYeBciSh/FVNbW581UCAxBQteYhVvHAwc=","assets/aislinn.avif":"/oJstWmmEtsDnCC3yJMTxofV8ih3AzNCafsz5RQeZh8=","assets/aislinn-mini.webp":"/XvgF8ow/SRL3M+vRCN0PrO0tx5u3zlPySQ2eEXI1NM=","assets/kurumi.avif":"WjB9FAq4biEnAXZ1ha6iNxsgeLoxvwx9mrjJxDd3mhs=","assets/kurumi-mini.webp":"hviVLDBKupyjSrrJqRhlCMxSWHnZwNqm9pGNgBTWOOo=","assets/sae.avif":"+eYpAix0q3kpSV/T3VniMd49pbYSsdbf1xM7I+z6njs=","assets/sae-mini.webp":"fP/ENsNNsShFR/brSw+ZbDUtOhmBLb6cZr5lL2CGBnc=","assets/toyone.avif":"tQgHaDA5Vu59AqadQ/ARv7eBim4DlJaMS0AazTuw3bc=","assets/toyone-mini.webp":"KUATja41Cet/h8sM4u3fgcdWHyBSihfaYLYgdw2F3wM=","assets/hajime.avif":"PZuS5g4QXgn5vkbdJ/RMX0W6GtpZzOH15ECx5v4aGP4=","assets/hajime-mini.webp":"SuYJwnkbRCB/dHHDInOGalUPOFg1JZjSVn4tyaET7jI=","assets/tomoki.avif":"UlUvDmpTlivhB6lXxTjQEFbFeOHFB+chzHMI+AbJEns=","assets/tomoki-mini.webp":"gwSn0VsoY8ALEs4HtkBcjhOoQV5Qgs71+RoCCCpYZtU=","assets/takami.avif":"MMbe/M79rfpE0WznKYhWBlQzbPN3gNxJjzneicbRWeA=","assets/takami-mini.webp":"T+n27/a8J1aN/Nvq3kFVoS49duLBsEKKNOVV+OvBkOI=","assets/seiko.avif":"zri+5qf8HHzgDY/W1zg1K9Or945dqK1pwfKPsgzuMQs=","assets/seiko-mini.webp":"jcJyv4/Czw4+tmX8TVa+NiPjjUPVn0wSpoe9eeiWHLo=","assets/izumi.avif":"yz6aS7ZkaE/ZsWe1j7UIuFeJYqhMmwXObwOd2QTEL8o=","assets/izumi-mini.webp":"JDSxVavyV92GuZ7GCYdQUhthJ0R0ki3Wl395Fj1TM0A=","assets/hiroko.avif":"GRtnGr5NTc8AXkEps1X0g49jeQMdDQVOqYhP4wTeEXY=","assets/hiroko-mini.webp":"iGx3eg4gw1l5BsPica067L2TXVtNNkzsHdOYDZ46N7c=","assets/miharu.avif":"cozYZOpbpbBA+tkcx/tyg/lEjXq/H5HXxADm5AAfi2g=","assets/miharu-mini.webp":"TAnrvUeAqTVHOFNjc2HcUGNiHElYvf8XTgUKVB51+0g=","assets/sumiyo.avif":"BBsGUKtbe1YR9n+isdg+ad4008+hJtsll3/Jl7EeuPs=","assets/sumiyo-mini.webp":"DgrHa3RrQNC+vyOSZ81w/t36YEaosEnOUeJesw9InoY=","assets/seika.avif":"ZcTKdnnXICs723zLD1melv2lwhpvW+suM08QIrzzHJM=","assets/seika-mini.webp":"hxw94cPa+U0izYLoawY24+8c6v/HK/X1bsQ1hJn47do=","assets/satomi.avif":"pBXGersxDkW3GmreRs+Qr/fkxjhtw6e059gCs7qE9jA=","assets/satomi-mini.webp":"ybE5CnLAGBQoO7JOuqyp9Ty9bOyGILeKtrDSeV7TwtE=","assets/kaori.avif":"Y5vRLO3+DdGQV3yHFLkzG2DelmBh03P20xDOGu1iHLo=","assets/kaori-mini.webp":"Wvx23mxEkh+y4as+2Gp9BaX0FiJyqJN7D+sSzQmMaJY=","assets/mutsuki.avif":"l2woYwtZ3zGr9GCr8Md+xTH7mzd1F15o9nl5xvu8l/A=","assets/mutsuki-mini.webp":"WUZjyKcYJEjE+tdvu60q0rc1SiOUS+WBpfraVKmeC7A=","assets/hero.avif":"ZxkJ0xroSjDr+csbt2KEQmxyBvKMWX6iGN0X7jb0VHQ=","assets/hero-mini.webp":"LFwSIoLkmly0pks98o9EYXTMo1GYS8YvInrXw90k65k=","assets/clubroom.avif":"PDROuoYzEv7QQalP8KeN0NQ0jBfdvdgAMRavhXqDm/c=","assets/clubroom-mini.webp":"QqX/IlRroB23+x1gk9VfHGD9CRHy41tTikueuNSPdbI=","assets/discard-hand.webp":"AFZz2Nr+uXu0GMefTiZMfsS5vxs9gfFhCwinfLKvtXA=","assets/discard-release.webp":"5IdsxyMrF8WPxo+x461GB2j/S0HajDYVJcyD/OfodGg=","assets/voice/saki.mp3":"GtQUht1mmxJZQrNGSWmhyI9qy2yoaSVyorq/QUdNImw=","assets/voice/nodoka.mp3":"hoEakxzn4WfeB2Q4cXRcI16Vvs+7FR845q/sTegfCIo=","assets/voice/yuuki.mp3":"Ihi3j00WY2S4h/2zuBhEtN40cM8I+6cEYBJEBRd6lPs=","assets/voice/koromo.mp3":"b6nj1KcsSA499hOpdY/hf+HZHdUSks/81cEFWiKARFY=","assets/voice/hisa.mp3":"1NfpxI06h0sW0XnHR6D+YlWCBl1lMXcEQtUXHNJ8S20=","assets/voice/mako.mp3":"z7oUfCFWEWyRHf9Eeh1AO+J5VBO7zsSfuPz255vEFTs=","assets/voice/mihoko.mp3":"q67EaJamW2g6xG33uobrEtHzdTl9WJfSa2QZRFRH7/4=","assets/voice/kana.mp3":"zmHBhdAbZBlEQqkGUzJHrKe7cHVO9V21VmhM+vBR52k=","assets/voice/shizuno.mp3":"7uiQ932L/IKzKf4g+2+GYnJnPx5pDZq+mDsAUEmpIUg=","assets/voice/ako.mp3":"GBEqcXPb2qP2ILC+zqcpQLj7OMZGinUeA8B7fyYoP9g=","assets/voice/kuro.mp3":"XE0xYl/wc0U17ZpsrTmwFQa8eswgQbp+PCj30WwSLLQ=","assets/voice/yuu.mp3":"1kDwhxbQc11Hevx/yCbrSBQy0dBmT43JU899iH0kVGU=","assets/voice/teru.mp3":"Te+giJfEoA58+tWn++CnDjpsUx2jDJfK3HSXB82Uowk=","assets/voice/sumire.mp3":"MNwsn9eYOKDTyUkOSN4U4tLQyr5MDh/U01usq4gaDWM=","assets/voice/toki.mp3":"30R3FNYE7P15a5L9tora897nLgbEoZyL+tDPFIIcYfI=","assets/voice/ryuuka.mp3":"gv+bOekTDSF5UA8DVeoESEmvXe+uKztP/2PgJ8o2zVs=","assets/voice/touka.mp3":"byI8vnKnCuyBV3GoUIndCFhk0KjqvZgz4nqVcRW516Y=","assets/voice/momoko.mp3":"EqKtOq/6QUm/CdebkjHMybXrNnDnd4tamBORPIHfoiw=","assets/voice/yumi.mp3":"goYgtgqHHDVoXcetn3+9rJx0UtWxBHlhCTf82s0ET+8=","assets/voice/jun.mp3":"FuI2deiw+1VLucyIUIwjHRtdLDJnfbaRoJnUYlLGSOs=","assets/voice/komaki.mp3":"ktU+K0JdcGtKZZUfSpMFyoRL6MmCRt39Go28MwWqhdA=","assets/voice/tomoe.mp3":"mYvCI3pLxESmIpoqrPXLfpCnQn0HUWWzXMm4rL1dG78=","assets/voice/haru.mp3":"UOomAcRhPWAETzWqhIHlR707rlqaRg+BZGZcE9gLEiE=","assets/voice/hatsumi.mp3":"fe0Qs45Jgff+X/iKjjRLZ3C0jHkrXfCGeNSlRE3bLUA=","assets/voice/kasumi.mp3":"2sq0pHVbJlWytJdGndmMtJ+Z3JrYjCAxfgSrGU1fMYs=","assets/voice/arata.mp3":"Ne/VHItIhWZxAhhAsknCeQpxKRPoLLlOQ1GjZglANBA=","assets/voice/sera.mp3":"RzLpEhIAn1w71R28x+vkGfmU2/poZnNTHh2xjLm0p7s=","assets/voice/awai.mp3":"5eZw6LyPEjK+JTB7x9JkwezND2oe4+WKfXZw6OWJDe0=","assets/voice/suzu.mp3":"9H92pa67WZ6CGyK6K06LxdGPuxrhv2ie0P3V8KjtNTk=","assets/voice/yuuko.mp3":"60WqHOU7QgDmmRetiBIrRkqDLOrbLc/8rU5CyCAOZcg=","assets/voice/hiroe.mp3":"/3hczU++TmTFdcHwUXITMU1I6IjPNZfgW1GC3aIkFZM=","assets/voice/kinue.mp3":"hG3+M99ILnXuo5/QSXFf9cRvehTqXTZrSSgj6DCvCg0=","assets/voice/kyouko.mp3":"TPSom5mC3T2ED0uMW6ej7+9vksJ1Kj7CXgcxzOxADPA=","assets/voice/shiromi.mp3":"V7CMMwjU+E9RZvclgOZqHDoZHEtrqMUWNaA77HMq/F0=","assets/voice/aislinn.mp3":"wk2U4Ni4OQuz6CI4vhDSnk+Js64InICA/oZfrCM3ezA=","assets/voice/kurumi.mp3":"cmaNTkrD+hvBRS1YnYfVsaNtmpjfEOOUgfROpqkWu5A=","assets/voice/sae.mp3":"ioLsxv7BMOzInCuVJvJJZnkuayh4hh/3iEHXlhrOBpA=","assets/voice/toyone.mp3":"4s9taxwEUC37AbaN5/N2mmivAc1FtQl1kkC7YEpdICM=","assets/voice/hajime.mp3":"n4SQi83LyHkol/CNToeR1yt8KQL46tpypJwDrLprrzU=","assets/voice/tomoki.mp3":"EZ6y06kuVSnpIWdQaNAt+7UGG8lIAVjZDyJITijVCHs=","assets/voice/takami.mp3":"l5rcWOE/gN2o5mAkxiyIoyBZnOWsWCJYTVZ02ZPetso=","assets/voice/seiko.mp3":"rZhbWygIg5IIPcEmUNER+5OauB740LeXder4rXZq8Q4=","assets/voice/izumi.mp3":"XeKWZNEvoFPkJAoW17VPmtJ7zSj7kmgl9Afyu+NCiVM=","assets/voice/hiroko.mp3":"xuHBh44CaN+LJe3BU3aUqyiO05g2xixKsa6P8quyuk4=","assets/voice/miharu.mp3":"xq9TpKu7z8kHZqYhbnSn6ew0Rq9ewL+V+FNVIOQnOq0=","assets/voice/sumiyo.mp3":"auJyEen/f0E5Bht+rynblFnhtQbq0/wV7hcj5PfssRw=","assets/voice/seika.mp3":"F6d+xt+haZ6ajlYnsbCHJuFEKFuDUwd0ztZMfpZXHlk=","assets/voice/satomi.mp3":"QiNVJbJIX7ruyO6abOd1+iWoUxjIv5J1Y322fOuqWu0=","assets/voice/kaori.mp3":"2nHKHKHCAYCqTfB4q6IUKxR/kzbTYcV0NH93rmhzU6I=","assets/voice/mutsuki.mp3":"67kkdehkpbzsDucM4Q3YEcoW44e9TpF2hHA4loUJBZM="};
const shellPrefix = 'que:' + scope + ':shell:';
const shellName = shellPrefix + shell['index.html'];
const artName = 'que:' + scope + ':art';
const offlinePack = url('offline-pack-complete');
const entry = url('index.html');
const shellUrls = new Set(Object.keys(shell).map(url));
const artUrls = new Map(Object.entries(artwork).map(([path, hash]) => [
  url(path), url(path) + '?art=' + encodeURIComponent(hash)
]));

// The shell is small. Reuse HTTP-cached, versioned bundles and verify the whole
// release before activating it. A partial deployment keeps the old worker alive.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(shellName);
    const requests = Object.entries(shell).map(([path, hash]) => new Request(url(path), {
      integrity: 'sha256-' + hash,
      cache: path.includes('?v=') ? 'default' : 'reload'
    }));
    await cache.addAll(requests);
    // Honour a previous full-download request across roster changes. Keep the
    // working version installed if a newly required portrait is unavailable.
    const art = await caches.open(artName);
    if (await art.match(offlinePack) && !await cacheStatus(null, true)) {
      throw new Error('Offline artwork update incomplete');
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    const stale = (await caches.keys()).filter(key => key.startsWith(shellPrefix) && key !== shellName);
    await Promise.all(stale.map(key => caches.delete(key)));
    const cache = await caches.open(artName);
    const keep = new Set(artUrls.values());
    keep.add(offlinePack);
    const expired = (await cache.keys()).filter(request => !keep.has(request.url));
    await Promise.all(expired.map(request => cache.delete(request)));
  })());
});

async function loadArt(cache, source) {
  const key = artUrls.get(source);
  const cached = await cache.match(key);
  if (cached) return cached;
  const path = source.slice(scope.length);
  const response = await fetch(source, {integrity: 'sha256-' + artwork[path], cache: 'no-cache'});
  if (!response.ok) throw new Error('Missing artwork');
  await cache.put(key, response.clone());
  return response;
}

async function navigate(request) {
  try {
    const response = await fetch(request);
    if (response.ok) return response;
  } catch {
    // The URL may contain an old version query or a shared game seed.
  }
  const cache = await caches.open(shellName);
  return (await cache.match(entry)) || Response.error();
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const address = request.url;
  const location = new URL(address);
  if (request.mode === 'navigate' && [scope, entry].includes(location.origin + location.pathname)) {
    event.respondWith(navigate(request));
  } else if (shellUrls.has(address)) {
    event.respondWith(caches.open(shellName).then(cache => cache.match(request))
      .then(cached => cached || fetch(request)));
  } else if (artUrls.has(address)) {
    event.respondWith(caches.open(artName).then(cache => loadArt(cache, address))
      .catch(() => fetch(request)));
  }
});

// Populate only missing assets, with a bounded number of requests. A retry
// resumes from the cache, so a lost connection never discards earlier progress.
async function cacheStatus(port, download) {
  const cache = await caches.open(artName);
  const keys = new Set((await cache.keys()).map(request => request.url));
  const missing = [...artUrls.keys()].filter(source => !keys.has(artUrls.get(source)));
  const total = artUrls.size;
  let done = total - missing.length;
  const report = finished => port?.postMessage({done, total, finished});
  if (download && missing.length) {
    report(false);
    async function loadNext() {
      while (missing.length) {
        try {
          await loadArt(cache, missing.pop());
          done++;
          report(false);
        } catch {
          // The final count signals an incomplete download.
        }
      }
    }
    await Promise.all(Array.from({length: 5}, loadNext));
  }
  if (download && done === total) await cache.put(offlinePack, new Response('ready'));
  report(true);
  return done === total;
}

self.addEventListener('message', event => {
  const port = event.ports[0];
  if (!port || !['art-status', 'art-download'].includes(event.data)) return;
  event.waitUntil(cacheStatus(port, event.data === 'art-download')
    .catch(() => port.postMessage({error: true, finished: true})));
});
