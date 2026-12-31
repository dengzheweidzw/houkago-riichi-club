// All cache keys belong to this Pages project, even on a shared github.io origin.
const scope = self.registration.scope;
const url = path => new URL(path, scope).href;
const shell = {"index.html":"GoJ0Gqh13doBsCR9uYBlau5evCvPWTlqQpsm4VhsMLc=","web/game.css?v=92093d6e07902cb1":"kgk9bgeQLLF7+BVBSxvTXzOk+mkG9XT2xuIYx7rtSsE=","web/game.js?v=e4e7d08c044b4944":"5OfQjARLSURGAqkDp7fFo1he+eRTBeU5UOlgKr8l43M=","web/table.css?v=ba85a4c90f5fc707":"uoWkyQ9fxweH9npFGaqLB3OaWNdKlHHtsHgjFh2idFg=","web/table.js?v=249d7b6fbd876036":"JJ17b72HYDaTT+V8uVWUKdx/pf/2zXwWf05XCWlQGcg=","manifest.webmanifest":"cWEWWvSgcRvqEFSWDJ0IjFb4ql1jMvE/IKPat6DxlM8=","assets/icon-192.png":"CS+8kYIuMSzHbddcFI1PgN60n9HJe+2C8TOpDD3IfXM=","assets/icon-512.png":"c1IFec37RHRSmh6VvCbSlr5MHutx7Ymk4TKNc2KAyMw="};
const artwork = {"assets/saki.avif":"dDlaZZl5tVwj0cYLCfRUCj3fW2F085Y8en39XY4VxJM=","assets/saki-mini.webp":"4gkvtRpgS3VuGGahrB4ZvjPmufok2KOtXWRBxrc46n8=","assets/nodoka.avif":"v7LGM9hKfbBnBFEUC3V+fihoOGncqSjb8RarP37fR4U=","assets/nodoka-mini.webp":"zCW8LTObUgLw3yNueI24gd4WsFjsqa6nL3fbG1NCgVM=","assets/yuuki.avif":"C5vgPFN0N5qEoRnN0IlRYvISGQFc5KYbDFcKi30dvuo=","assets/yuuki-mini.webp":"01IYbhAZWXo6W+5c2it1xaijJxIV4RWZFOi8tj4tqrE=","assets/koromo.avif":"0DB9o7Kwk8wjnGNCX72DmiIWF/HY9pL1qwSRGsAd0rI=","assets/koromo-mini.webp":"D3JehfnL43SGgaAyHIyHt7eaGTboAJBHKDq7G5m6C4Q=","assets/hisa.avif":"yUffUDPceCT39RZZFYRGtKkucsxHyKxrMxJBikJcW28=","assets/hisa-mini.webp":"/8XApm4NBHDN1pCEnFuO/VWKtKB6kxydJv237fyfu9I=","assets/mako.avif":"tQbPYjj3IiPDoQM2grzjHZ2Hc37F0Un0465sZhHnWtY=","assets/mako-mini.webp":"KZoLTDnMdozq30RXSlw+vipGA/c/KO4SeNP76fVALLM=","assets/mihoko.avif":"tBoUrFLpuAA5ubE0r7kzSVIy+o4LqwfLX2IJLwHwMf8=","assets/mihoko-mini.webp":"VJfz3gY1Xr+LIA7ICldG83MOEpEo3ABhWgNPJFUNMi0=","assets/kana.avif":"QVdEFRLUt/rmlEkQxopzAuLjRFhkkpYYUWPJoJA0M/E=","assets/kana-mini.webp":"dPtbs3CK+17R4pCW34b7H09xsheaWGAwY5ZotnCp5eQ=","assets/shizuno.avif":"cWtEJKEWXOBE/UMdYeEZR52lmQfu4VZWW2qJ0d43m+A=","assets/shizuno-mini.webp":"3GiNYFoEGoiWtuPzzMvJxJfBpTRsrhZdaIg3ztMDQ18=","assets/ako.avif":"hUafPlQ8+WQyZWurRfnDYtpdaRJoMoSjL6KGqfUxi2k=","assets/ako-mini.webp":"F1MUEyf3Vi396CpuSHbfURIozSVkZmyZmgKSjNN/jCI=","assets/kuro.avif":"BrucvrByTDZZRCdu9Xlo18+Uq0qASQjhgL82BGbN6iw=","assets/kuro-mini.webp":"4t8NuC9I13wkoweTqxCMF4FLhIh77KoapbrDzBb+avQ=","assets/yuu.avif":"yT0zDeUiK/qdtSjCy60oOm1Y1OQuTRgfrzYFdWMebyI=","assets/yuu-mini.webp":"eGRrVJnqIWn6vBf6dA7vO8A8EiJj0J8dGm+z6ksNm0M=","assets/teru.avif":"oxhqhB+ICEw8UO+hfBaYQ7+KOZr1hIan0E6sFuMCLn0=","assets/teru-mini.webp":"1MgEZfzTkaSjG9FoB6y36S2tAWjQNalWiKeCxOFo9As=","assets/sumire.avif":"Wlixawy/NgTtF6g/wBdCSRjyr7GX+sPPwxCa3lJmvis=","assets/sumire-mini.webp":"gEniyfLFI0zPT44k5OVb+7VjiO/ZLSFc9rAHTVPfpP0=","assets/toki.avif":"YXJ0PEqpZZmH/h6lDDQ5eyF2nqYQmStofZotjMK9QWk=","assets/toki-mini.webp":"Hnl5qr/dxX6vgTAHuSNDn/ZwNFNqOPMguu2JE90MnqQ=","assets/ryuuka.avif":"FrAgTqdU0s65vd6hYxi+w3iOJrAcjKtYJ4JPF0WM5RM=","assets/ryuuka-mini.webp":"SGQnXa7k7dImofWQMdk2/WHyHxPuZjNfWnCIDagMAnE=","assets/touka.avif":"H+FI+wOw12MfulNgnFcVrjW0qA3bJ0jY+sKXslr54sE=","assets/touka-mini.webp":"NW1hi03jRYy/MXKjpcnqcQGiXG2EIJmn4EN+SFaBqco=","assets/momoko.avif":"ZbrHnvN58Tg53+5QyuQPPsz6tUUkCvBfZFDjc6a0pHA=","assets/momoko-mini.webp":"8QR9GTjXXjX1sLxEkRueY6yjCZBYdbI5QVrSm99Z1cQ=","assets/yumi.avif":"6o5A8bFgYDoyJMwas1TWAiEanRHCSV5bD1l3kdp2hy0=","assets/yumi-mini.webp":"OfdPceToPSO/Rig8lEAB89C7wO7CaCRfjYzqJiwuq+c=","assets/jun.avif":"aitcF6xV4jWA0ghtc+h5SLajfhiosLo85ErA2+lENHc=","assets/jun-mini.webp":"NVEAvVFP6LFdIgowsTMViB2i/ggxzgPAXWCOHntyHj0=","assets/komaki.avif":"EDVvXOXw8FHzGIVs0qry+IwwtC9l7B3W3Rh3A2KqW4U=","assets/komaki-mini.webp":"GPcvNPmJLBV7+qYyf/950+XndwKu1NX30X/PBcdM0RM=","assets/tomoe.avif":"XEbuqrG7X18JjK4yWm5m3XLOlpaX8UfhVSYMMyKKsDk=","assets/tomoe-mini.webp":"q9Vge07EerH08BmDMK8V23milv67pN3ER9oioHnhoEo=","assets/haru.avif":"KoHYEBDiTMdEUNxJngmbdIeImBn7x5Aj1d64pNE53AQ=","assets/haru-mini.webp":"951RWd7AjW4YCXIGboyKewDgFwHNHklMaqWswMcx9BY=","assets/hatsumi.avif":"JeEu3klzZog5+pJfeljK/KBPBRyam7UWuKFMzDo5Rwk=","assets/hatsumi-mini.webp":"MXi8LjY4525BBtue62VijAEykZ4PP9OLubjaDQGOy2s=","assets/kasumi.avif":"8Vrk6yziYWX7AH08uSQr9TIhwG2uCNjAQ2wcQTMdTdY=","assets/kasumi-mini.webp":"qLaZkpNGtXx/3tm7CFn0uf3B4p8uU6ZncjUSO1Sim9E=","assets/arata.avif":"xs/VU4AdYR6vVyj5Ol2M126bZ0YRuiMOHcD1RXyAy/I=","assets/arata-mini.webp":"aZbDjXTfCLM4aFVA0J0IDwA3zCzhdLUSBSuf0CXB90s=","assets/sera.avif":"5l3S+giiGJBfQ6cVwldXV2h9GEw8BMEjNbhKm+0wpAU=","assets/sera-mini.webp":"wpFMI+3RW2sDDqSAzj4604DcE5KsBT+NYwRro69aE8g=","assets/awai.avif":"ktijCkjyPVFT8ga4rvl2v/FRO24MtHJqfcFu08phjA8=","assets/awai-mini.webp":"bK0HzUdTWgBlIYtB61kqYtg9czWFDLQsYDQebUoyeRU=","assets/suzu.avif":"7khdSzZg+2AOHqmdE/o/i1pCc3Ze0aJJYnF+f/HplTM=","assets/suzu-mini.webp":"gcEZhdCafjjME7E/nQrHLiqpPkgjpydeGxui86v2OPA=","assets/yuuko.avif":"4dKAzGFwRFVa0AzNMgblEhI7SuFxWDekfGzIVBjdUM8=","assets/yuuko-mini.webp":"w8qzBnZ5lObrQsKlWdLuJ4yypD0ubktORV8/j+Lj25o=","assets/hiroe.avif":"A6Hn7oHvnjN7rOAIfa3SS0/6U3vT1QrTKtLUgz1p90M=","assets/hiroe-mini.webp":"9UOyqciVPHxfwDcJaDy+S4zu3xVQ5f4v9GOCm5cjLog=","assets/kinue.avif":"TFi8rnFepoRmf8YZi8AQEGSxIT7262DrasLBdp7xIow=","assets/kinue-mini.webp":"PIOBpjZU0lSRIrkZgaKerlxv8T2g//RAMNGZuUgwBj0=","assets/kyouko.avif":"NDis+Hf3GjasGrsTOmUrbCmCTrATnXWWn+IpTvACURw=","assets/kyouko-mini.webp":"hOGcxlZvR3GmZe+eQyGiLzOf8nWlC2hlnbja4wGp3So=","assets/shiromi.avif":"wSnzQnNFUKf432zFG5yeBjxM+AYAS6yiOXNF/U0vzuI=","assets/shiromi-mini.webp":"ceulw9ZvMisaSoq3agL0BwxJquugT1KnJ8XTs3e9CHY=","assets/aislinn.avif":"/oJstWmmEtsDnCC3yJMTxofV8ih3AzNCafsz5RQeZh8=","assets/aislinn-mini.webp":"/XvgF8ow/SRL3M+vRCN0PrO0tx5u3zlPySQ2eEXI1NM=","assets/kurumi.avif":"WjB9FAq4biEnAXZ1ha6iNxsgeLoxvwx9mrjJxDd3mhs=","assets/kurumi-mini.webp":"hviVLDBKupyjSrrJqRhlCMxSWHnZwNqm9pGNgBTWOOo=","assets/sae.avif":"VXDE5yapa/3uhPjDuEBjJEgva6z908PWUGi5LmXh2rk=","assets/sae-mini.webp":"9CkpmNFZffutAvBGnjUquzvbZcB289pDZ0SDYDtdL7E=","assets/toyone.avif":"tQgHaDA5Vu59AqadQ/ARv7eBim4DlJaMS0AazTuw3bc=","assets/toyone-mini.webp":"KUATja41Cet/h8sM4u3fgcdWHyBSihfaYLYgdw2F3wM=","assets/hajime.avif":"c/mELzdOaRl/HOObd1QgYHRhSPxOKaaJQLp3bk2MsxU=","assets/hajime-mini.webp":"Nd5IAwi4FDDrn3b+zzVsokDkUYAdE7tDFNxEfP0lJDI=","assets/tomoki.avif":"UlUvDmpTlivhB6lXxTjQEFbFeOHFB+chzHMI+AbJEns=","assets/tomoki-mini.webp":"gwSn0VsoY8ALEs4HtkBcjhOoQV5Qgs71+RoCCCpYZtU=","assets/takami.avif":"MMbe/M79rfpE0WznKYhWBlQzbPN3gNxJjzneicbRWeA=","assets/takami-mini.webp":"T+n27/a8J1aN/Nvq3kFVoS49duLBsEKKNOVV+OvBkOI=","assets/seiko.avif":"Xc3cm1msiWnXH4fzd5oP1UAWJFsEwPgJEbhure8VjKs=","assets/seiko-mini.webp":"jKRw6IH0Kk6lWmOHDvtEpe7Ln9Yj95m78BOJSHVkuKk=","assets/izumi.avif":"MaWF5GSV5CDkT3QgZw80lYLGHYCQ/vfBhRNlsI3BJe4=","assets/izumi-mini.webp":"rN4l7Ix+wWtecxQ1/36CXS9D8vrK+UrP4cJBXuA/wiE=","assets/hiroko.avif":"HYvVQKhxZApYVTMlt9sOVz3L0yjp2Gpd59iK4JxEPrQ=","assets/hiroko-mini.webp":"Nk0fmuvEWEww3sc3jWw3AUqUusXUEc/j+VBC0rd7rdM=","assets/miharu.avif":"go5UY9ed68oOLnCBfXUx+LA7wSGYKOi33kIRg121XaM=","assets/miharu-mini.webp":"anuzoXluhUG5Wumn1w8+ELrbSKSxV5afwt/Anl8eFTY=","assets/sumiyo.avif":"BBsGUKtbe1YR9n+isdg+ad4008+hJtsll3/Jl7EeuPs=","assets/sumiyo-mini.webp":"DgrHa3RrQNC+vyOSZ81w/t36YEaosEnOUeJesw9InoY=","assets/seika.avif":"ZcTKdnnXICs723zLD1melv2lwhpvW+suM08QIrzzHJM=","assets/seika-mini.webp":"hxw94cPa+U0izYLoawY24+8c6v/HK/X1bsQ1hJn47do=","assets/satomi.avif":"pBXGersxDkW3GmreRs+Qr/fkxjhtw6e059gCs7qE9jA=","assets/satomi-mini.webp":"ybE5CnLAGBQoO7JOuqyp9Ty9bOyGILeKtrDSeV7TwtE=","assets/kaori.avif":"iz6dKCMbSzTpUKqwXl7dLDbGAoWazin9DgjMVoCIcnQ=","assets/kaori-mini.webp":"b33eu4VbA/uqjmT2DlkFQuANx3sFQ6CfE6jNMFSUzoY=","assets/mutsuki.avif":"l2woYwtZ3zGr9GCr8Md+xTH7mzd1F15o9nl5xvu8l/A=","assets/mutsuki-mini.webp":"WUZjyKcYJEjE+tdvu60q0rc1SiOUS+WBpfraVKmeC7A=","assets/hero.avif":"ZxkJ0xroSjDr+csbt2KEQmxyBvKMWX6iGN0X7jb0VHQ=","assets/hero-mini.webp":"LFwSIoLkmly0pks98o9EYXTMo1GYS8YvInrXw90k65k=","assets/clubroom.avif":"PDROuoYzEv7QQalP8KeN0NQ0jBfdvdgAMRavhXqDm/c=","assets/clubroom-mini.webp":"QqX/IlRroB23+x1gk9VfHGD9CRHy41tTikueuNSPdbI=","assets/sakura.avif":"FJxQ7aqEr4ghBps2EWIoamIEYLCf+IFp3PvJ7OyAvlk=","assets/sakura-mini.webp":"KQV/0YAcjy11Q41F9+VRyu/MGp/0r6Al6J07Ym9QTyk=","assets/rain.avif":"IkiUDRYS0XjaNABLBqTeXflCLD7JWJ2H0R1eq6u2+FY=","assets/rain-mini.webp":"2j2egvjafiPEXD1ec3Vb94HHdeXRrVmqbGmIPWT33BM=","assets/lodge.avif":"eMd+Lgdr59mrszCkUqApROO0Y6r5Ub/NjfXU7IQYqkU=","assets/lodge-mini.webp":"0JwDXO7fj1M+cNlAuXoKH7QuLEdHY6k8yuuNymBrd54=","assets/snow.avif":"Z4pZL3s37EMDoeREF/XHrGJnwinggkYByMkFIFYFTp8=","assets/snow-mini.webp":"qw0JlzC8RLXkeNwiAOezulTGRaG4sh7WwXjNpdGCK7w=","assets/arena.avif":"EXxuO4QTNLoRXQfTzWOxOj/ZXO9N2xi1sWt1JFQ/1B8=","assets/arena-mini.webp":"/JzC6W+S3d3H58TUhQpV5NWHU9B//H3cO+cWtI15fNo=","assets/discard-hand.webp":"AFZz2Nr+uXu0GMefTiZMfsS5vxs9gfFhCwinfLKvtXA=","assets/discard-release.webp":"5IdsxyMrF8WPxo+x461GB2j/S0HajDYVJcyD/OfodGg=","assets/letters.webp":"vwxmPFSZCY4TY4+1inLdYD1tVE4rQ4RqhsoNGP5Ee64=","assets/voice/saki.mp3":"hv3s9s1y952ZVGeOI4KrSFGCf+SuPODjlzQWXv+JGtw=","assets/voice/nodoka.mp3":"ytOv4MEfVl8sKLqh+qhvpRurBOR2hSXMsJQTqpCNUlA=","assets/voice/yuuki.mp3":"RgsgK4UQ1I/EhBSS61GumVDZy9tlXzCIR8RWIrSi3u0=","assets/voice/koromo.mp3":"EqN7UUD3domWOhGWGatI9bR98V7e5zDBZlAMueOofQM=","assets/voice/hisa.mp3":"wYs+uvY1iJE2IsArovW/TdY5BBtzlHfoCNC0+NI8gAk=","assets/voice/mako.mp3":"fiWlXcHaX8z9ghC1yiIqf+EHYsRJj+6QaSVU4aKuKO4=","assets/voice/mihoko.mp3":"Wbjq2/WYu5q48HF6LZ3ctj7W+ATvoRmhNkuR0+aY5a4=","assets/voice/kana.mp3":"fFYPpR1moXeVZ5b8smTpJ2iIiCIYfdiLz0uXJ/j0aGI=","assets/voice/shizuno.mp3":"tJzUm/Xor6FHWlNT9126fVkSpgTh6jJ3SD24c20/p6U=","assets/voice/ako.mp3":"5+QeVVwuyFUwRRBUtZdOt0+w70bbnAMdga9XWbtcTP0=","assets/voice/kuro.mp3":"xPh8G9IuiZ5CM85GMgIBM8Hit/s/nqX4e1ngTw8QpIs=","assets/voice/yuu.mp3":"WLBCgJN5H9ErXNfifY5QhZawEGIhKlctd98/WxcVk+k=","assets/voice/teru.mp3":"te48aneomNrxmBTrpYFrHPp847hHYu6iGZHAf9dONzk=","assets/voice/sumire.mp3":"CCIP1AM5KLXJ2jZrjZ4siZiFtGd3OEwiCbeVB1BNe/o=","assets/voice/toki.mp3":"WqblEZrbhkqmS0RdybqoHz/YP38WdFyjAC0ou1lS6lo=","assets/voice/ryuuka.mp3":"3VUp/6/BzbuUSO+QUNCk7C+HSlIRRjR85hadLWG2dIk=","assets/voice/touka.mp3":"+EsrO32uF1/9LgGsL08t1b6DYYebn8cAE33FiJeRpg0=","assets/voice/momoko.mp3":"gSsh+ZJZbIN/fegjFpLNWvKOSsNveS0wr3RJdNAjXho=","assets/voice/yumi.mp3":"P6L4cHRuiW/yfzDKzMxrsZtKiJ6MlwlGUnEM3rWMTDY=","assets/voice/jun.mp3":"vjqCNgQkGMr8gurZuITLhkt5BG22bqFWGsegZ4cZ8WA=","assets/voice/komaki.mp3":"7/pn0+LEuotBls/lJ/VUC8lMwrFWwXKG7zW5Zht8fhM=","assets/voice/tomoe.mp3":"FIAB4Nx2qpakMHW6pCtYffrqjiySe3VOe9yfWI4zwRM=","assets/voice/haru.mp3":"WI3KUSnGgTcrmU+hRPP27VQHSMgqtg/KHXU6agHcOi0=","assets/voice/hatsumi.mp3":"KZXHd/CdgDPaqIAj3AwbGlUpryHyCJvicS7dtHd3RyY=","assets/voice/kasumi.mp3":"wOSS0ydDSX0Xc/9CDnuz97ZYDcKMJeqr70q24K78K1s=","assets/voice/arata.mp3":"SnGUZ5i9RGBaSmdrT1/Vrsb5jVArdhQDJ/OPQnvoTI0=","assets/voice/sera.mp3":"G5fqepCUIAHeNakcN+6ncgiIan8ie0dtwyUvse1xZFI=","assets/voice/awai.mp3":"/RHP+Fe19ZhLjhmfp/Wrkxz1ht7cSZLzsioFpahrK7U=","assets/voice/suzu.mp3":"uOsHxKBRjnqHjzFP77RDnsxk4Nkm0Bh+rtPRmnJgQsA=","assets/voice/yuuko.mp3":"2817ot3a2C451UtzbhBDmLw7tpRP55tl9EwY0CqMBvY=","assets/voice/hiroe.mp3":"wcycOYgDwXTkkvH3VAi6dlFBNyCOApc2stmud+baFFY=","assets/voice/kinue.mp3":"iKyuL890tpCZCnV0+JsqmT+azBxATf6d0bNXHiYfGE8=","assets/voice/kyouko.mp3":"GODPwvbCXy48I5ioHAC+EIewHmxZ4cnZyyGELaTa16A=","assets/voice/shiromi.mp3":"bEYCtZJK35DnbD8QBE5U8LBgxKdZAESUHK9+YBGzi4U=","assets/voice/aislinn.mp3":"VUE1z983IxFd13IQl+HEyB33ITzK4petnf4T5E2GT54=","assets/voice/kurumi.mp3":"rnKKxW7ugMQytYdTCN17UxFsJna5LiVPATttSdzjn5A=","assets/voice/sae.mp3":"NgHSVBaF/J8bjmLoo/YQwcRqSqYgIBHBrct0cLbIuME=","assets/voice/toyone.mp3":"FgIEnTWk2zn6LrZ2vfiwxaIiZIH1HjEmPJ2uwof1Ei0=","assets/voice/hajime.mp3":"U2IH0VtHyCiYk6I1QKAwYd7FAjW1XItILVftEcEbmFg=","assets/voice/tomoki.mp3":"kRdVu4qEoRo7hncCZBc6klMCEgKhzxz7lCLDB1x/nHg=","assets/voice/takami.mp3":"aGGJLGp87BV7GbtJnT7SXDWr+vPxwDEFJ4kolmQc1OU=","assets/voice/seiko.mp3":"szEW4cKdbq5FkzU1WNXJBCy3zcVTRE5spi44QtCgr1o=","assets/voice/izumi.mp3":"FEjY4T4og8NvxL7m90pntfijcSTO5T7UcviIFk7YqjY=","assets/voice/hiroko.mp3":"7trwjJNk/Gh0QwXOs2gIGm9dYcxLoXfyCbiT34NnNSI=","assets/voice/miharu.mp3":"7iZHfRLq3DVkX5DB/dMuEz053lUZXXgFhxZ4qaLZ6Uc=","assets/voice/sumiyo.mp3":"Dx9RuhC3LisrpfKmqSOBF7K5VpJaxiexQ3GuvBdmfo4=","assets/voice/seika.mp3":"ZXGJlAN+u1BMAcKkfAfJROgUZUvCG9UXvZ1wl6KYGGM=","assets/voice/satomi.mp3":"es9qzZzWP4Swjp85OBOdbontTc6u3viFlTFXPjADH0Y=","assets/voice/kaori.mp3":"BhebTtoedHTItCH0jyeBosRNsm/BYTTDZc3URjpHRNk=","assets/voice/mutsuki.mp3":"aepEiwC7ml14siO267uCiY2vq3kEwHsOWIWp7Wb/8uQ=","assets/voice-ja/saki.mp3":"OIvNWDRuZ3IU5gogWW92FLa1SKEeZDl62wZYog9YpoA=","assets/voice-ja/nodoka.mp3":"JhWERvVAFBgdaP6wKck5Xrsnb3LzJKdgQiFmYlii5yU=","assets/voice-ja/yuuki.mp3":"GmnWayDhPs/Dswoaa8THgPrgB0mCyi4coDVM0T8vJCI=","assets/voice-ja/koromo.mp3":"Sp6Tk7anrgziZT4ypIl7ylLt21kK0rEOYAPZmls/h6o=","assets/voice-ja/hisa.mp3":"H1r+gOK3taWaScZqi4UZm/OJK6AIzaZF5WHvgeUPiYA=","assets/voice-ja/mako.mp3":"GK+RqM2tJZrZDnnmbuBOg0Hljj5XfQ9qRvTf4TWIwi8=","assets/voice-ja/mihoko.mp3":"lQ08A9y6IT3IwN0T6HF/PcpdSIuA6tqotO+u2xSRr/E=","assets/voice-ja/kana.mp3":"wOUb4apUaqtWHLEK/45+np+/A7q0Y//K1o3bHyR9B0w=","assets/voice-ja/shizuno.mp3":"KafDt2gmkVZqFETntaWBQUt6vnvbRIc8rwyChBlBhm0=","assets/voice-ja/ako.mp3":"kP0chR7JTTkcbzoc731TDmlgxWj4kzs+e0rp5MagU8U=","assets/voice-ja/kuro.mp3":"hT88WPgAStPn7Aw/nR1UYCU5EuywNPQtaGH4B9XNp18=","assets/voice-ja/yuu.mp3":"kHIWuNqjrWnVjzuoyQ8EDxPQQUSHMoproCfv208KgzM=","assets/voice-ja/teru.mp3":"fn1cLg24lMB2N5vEt3bbnh/n/DqBwJpE2IWq23BXOdk=","assets/voice-ja/sumire.mp3":"Ze0bU8sJln6e6yitY18MOw3rNwriNAPIb7Amy6YZh5s=","assets/voice-ja/toki.mp3":"1auSuBFQwlnlAuHjbU4scLl7eGuu3Guf6JaRVMVDebQ=","assets/voice-ja/ryuuka.mp3":"n9+HE6RXtJIUB03m7wKZHLUv7dm1/x/Ng7PUMZHq6K8=","assets/voice-ja/touka.mp3":"/aFZyK1vn9HdNmrJ2KF0h/Tp4id7lGihg0gXGYGFPRk=","assets/voice-ja/momoko.mp3":"4ZArhlmEvC9ms9VPRhEJL79ZBG6W4MCmGVJoKKJN2bs=","assets/voice-ja/yumi.mp3":"zPbV9vO4fGBLx86/7kYKHzuxYIQzwNo6BQDenUXT3eI=","assets/voice-ja/jun.mp3":"Tv/+MFmddl/7Nh3qQhd9cZaY9BKBMh5I2W8VlbOOjFY=","assets/voice-ja/komaki.mp3":"yjSxiiXQs31HPJHesPEkIZq8GGnnxwEZula2XokKFr0=","assets/voice-ja/tomoe.mp3":"FzSsrOo8hDr+s+CjJSDBBNGVl9a62pWv4nvjb9A5YUc=","assets/voice-ja/haru.mp3":"J0cdKFAtj9JNIatvHUjoHZpmXEo6yzZyZarD0JnHRnA=","assets/voice-ja/hatsumi.mp3":"fAUL5w1QVmZg4PjvVfqpEr+1AF+lyk5cu/Ag0QEzzAE=","assets/voice-ja/kasumi.mp3":"MQAunubppk3UERLgGerQdIKDkh44x0PoaGfl1RC0wiI=","assets/voice-ja/arata.mp3":"FXrEQFbyZmFgcFGeY3WtNr5cn6nKJBhQx4rWEfgJN3g=","assets/voice-ja/sera.mp3":"wX7iU8L9zQ2HEF3kv4oHDPim0KxUDoOc4mqD+fVwu9U=","assets/voice-ja/awai.mp3":"X8MBEUQTOwOxhKJV+nitKPPearTaPp8AFre6x1ExeMI=","assets/voice-ja/suzu.mp3":"ELQp6KnYDElxByZMGMZmebNUqejGGaf8SbMV2cYDMMg=","assets/voice-ja/yuuko.mp3":"dcV4ZmKd11yNEuQeJB3awdi8rb8H2atDu/97vIDN5+c=","assets/voice-ja/hiroe.mp3":"8LpTNNsHdbLSxFHcvJHlKxc37tOTdQ2880ejAWKUT0Q=","assets/voice-ja/kinue.mp3":"PKc3p6vtjdMcZw8CRRwOat6pdSdxvx6afJkOTzz27eU=","assets/voice-ja/kyouko.mp3":"umJS431syvDkwPszG41powPA7Ce6YNSPBcblIAynRPo=","assets/voice-ja/shiromi.mp3":"/rnnF8f3Vm/04h1lSaM3pZ1FAWBmZjsUBURVpiIuxQo=","assets/voice-ja/aislinn.mp3":"YR4jpHsbuMuQzYFVB7FPel3hiCy/507dBXi0QSUULx8=","assets/voice-ja/kurumi.mp3":"mtDfGI6inOPRBZQXp6eq54xcl/Q+EZJLiATLXPYu4c8=","assets/voice-ja/sae.mp3":"p6/rytKmhTK4luqiuDspTdQszBf4vejGnQjx+bOz5yM=","assets/voice-ja/toyone.mp3":"Pq/4ayCOzyWcuOOkwl6/8vGDh4CtNC0wk/KP3XEHR5s=","assets/voice-ja/hajime.mp3":"ZYbKW+jTza19QMRvt4Mu114K2X1eAxVbW4wIWiaAwCs=","assets/voice-ja/tomoki.mp3":"QKNgaViocH8/7KIZsvOOn2NbcoYsRHElbQ9zgzBnb1k=","assets/voice-ja/takami.mp3":"mQyyuz/PzP6VyNLnt4cWyxypp+JaYjzE0d8cSYbdAu4=","assets/voice-ja/seiko.mp3":"9LXxCdkR8LyTN864v4VZBPxkGAu8k+GTXYIXyzZotRI=","assets/voice-ja/izumi.mp3":"8hGEi4FibbRd6LcDhl+32ZSk0JnCxGOQaa0ZmErsryk=","assets/voice-ja/hiroko.mp3":"AGkuWSGpUa4URWA+dplHzSryeBCm8GbnOggNrL0CIZM=","assets/voice-ja/miharu.mp3":"JJWRq6P9vySuifQ1PHTUrVlZ8jeT535RiAWAvAtpYis=","assets/voice-ja/sumiyo.mp3":"qSaXvH3y4oRH+vv2+PQRn+LjMGxDtzo6u5amHmiKDRs=","assets/voice-ja/seika.mp3":"I1PtvFRQqdIXEBfBPQW2uiQppNqpD06CBo7ZxLZX0qI=","assets/voice-ja/satomi.mp3":"Mw20FdvNJelRvsrQkUROQalnjIxch20eLlpJ0JMCso8=","assets/voice-ja/kaori.mp3":"LxNHQjqqQfG672xyRmcv/sJTHA6VKoIpXGZQDSBXTYE=","assets/voice-ja/mutsuki.mp3":"WZVmZncRj8BDiYlgepTZOgDRrQAxlmNBpN9DXByrMNk="};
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

// Reuse already downloaded files on first activation. A stale HTTP-cache hit
// cannot poison a release: retry against the network if integrity fails.
const pending = new Map();
async function loadArt(cache, source) {
  const key = artUrls.get(source);
  const cached = await cache.match(key);
  if (cached) return {response:cached, saved:true};
  if (!pending.has(key)) {
    const task = (async () => {
      const integrity = 'sha256-' + artwork[source.slice(scope.length)];
      let response;
      try {
        response = await fetch(source, {integrity, cache:'force-cache'});
      } catch {
        response = await fetch(source, {integrity, cache:'reload'});
      }
      if (!response.ok) throw new Error('Missing artwork');
      // A full disk should not prevent display of a verified asset.
      try { await cache.put(key, response.clone()); } catch { return {response, saved:false}; }
      return {response, saved:true};
    })();
    pending.set(key, task.finally(() => pending.delete(key)));
  }
  const {response, saved} = await pending.get(key);
  return {response:response.clone(), saved};
}

async function navigate(request) {
  // Only a fully verified release can take control. The browser checks for
  // worker updates independently; a slow origin must never stall repeat visits.
  const cache = await caches.open(shellName);
  return (await cache.match(entry)) || fetch(request);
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
      .then(item => item.response));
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
          if ((await loadArt(cache, missing.pop())).saved) done++;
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
  // A room, four seats and an independently pinned host can load before clients.claim().
  // Copy only successfully displayed images, never arbitrary or voice URLs.
  const visible = event.data?.visible;
  if (Array.isArray(visible)) {
    const urls = [...new Set(visible.slice(0, 6))].filter(item =>
      artUrls.has(item) && /(?:\.avif|-mini\.webp)$/.test(item));
    event.waitUntil(caches.open(artName).then(cache =>
      Promise.allSettled(urls.map(item => loadArt(cache, item)))));
    return;
  }
  const port = event.ports[0];
  if (!port || !['art-status', 'art-download'].includes(event.data)) return;
  event.waitUntil(cacheStatus(port, event.data === 'art-download')
    .catch(() => port.postMessage({error: true, finished: true})));
});
