import re
PH = ['Колесо болезней выбирает — и ты проживаешь её. Крутим!',
'Чума... но не та, о которой ты подумал. Танцевальная чума.',
'Страсбург, июль тысяча пятьсот восемнадцатого года. Женщина по имени фрау Троффеа выходит на улицу — и начинает танцевать. Без музыки. Без причины.',
'Она танцует час. Потом день. Потом несколько дней подряд — и не может остановиться.',
'А потом происходит странное. К ней присоединяются другие. Через неделю танцуют уже десятки людей. А через месяц, по хроникам, — сотни.',
'И ты среди них. Ноги стёрты, ты падаешь от усталости — но тело продолжает двигаться.',
'Как это лечить? Врачи решили: болезнь пройдёт, если танцевать ещё больше. Город нанял музыкантов и построил сцену.',
'Стало только хуже. В некоторых хрониках пишут, что люди умирали от истощения. Правда, историки до сих пор спорят, сколько их было.',
'В итоге танцоров увезли в часовню святого Вита — и эпидемия постепенно затихла.',
'А что это было — до сих пор загадка. Одни учёные думают: массовая истерия от голода и страха. Другие — отравление ядовитым грибком в хлебе.',
'Самая странная эпидемия в истории. Без вируса. Без бактерий. Просто танец.',
'Какую болезнь крутим дальше? Пиши в комментариях.']
head = open('engine_head.js').read()
head = re.sub(r"const PH_TEXT = \[.*?\n\];", "const PH_TEXT = [\n" + "".join(f"  '{p}',\n" for p in PH) + "];", head, flags=re.S)
tail = open('engine_tail.js').read().split('\n')
tail = '\n'.join(tail)
tail = re.sub(r"const SC = \[.*?\];", "const SC = [d0, d1, d2, d3, d4, d5, d6, d7, d8, d9, d10, d11];", tail)
tail = re.sub(r"const TRANS = \[.*?\];", "const TRANS = ['glitch', 'iris', 'slab', 'zoom', 'push', 'glitch', 'slab', 'iris', 'zoom', 'glitch', 'iris'];", tail)
HL = "const HL = { 'ЧУМА...': C.coral, 'ЧУМА.': C.toxic, 'ТАНЦЕВАЛЬНАЯ': C.toxic, 'СТРАСБУРГ,': C.candle, 'ИЮЛЬ': C.candle, 'ТРОФФЕА': C.candle, 'ТАНЦЕВАТЬ.': C.toxic, 'МУЗЫКИ.': C.coral, 'ПРИЧИНЫ.': C.coral, 'ЧАС.': C.candle, 'ДЕНЬ.': C.candle, 'ОСТАНОВИТЬСЯ.': C.coral, 'ДЕСЯТКИ': C.toxic, 'СОТНИ.': C.coral, 'ТЫ': C.toxic, 'СТЁРТЫ,': C.coral, 'ДВИГАТЬСЯ.': C.toxic, 'БОЛЬШЕ.': C.toxic, 'СЦЕНУ.': C.candle, 'ХУЖЕ.': C.coral, 'ИСТОЩЕНИЯ.': C.coral, 'СПОРЯТ,': C.candle, 'ВИТА': C.candle, 'ЗАТИХЛА.': C.toxic, 'ЗАГАДКА.': C.toxic, 'ИСТЕРИЯ': C.violet, 'ГРИБКОМ': C.candle, 'ХЛЕБЕ.': C.candle, 'ВИРУСА.': C.coral, 'БАКТЕРИЙ.': C.coral, 'ТАНЕЦ.': C.toxic, 'КРУТИМ!': C.toxic, 'КРУТИМ': C.toxic, 'КОММЕНТАРИЯХ.': C.toxic, 'БОЛЕЗНЕЙ': C.coral };"
tail = re.sub(r"const HL = \{.*?\};", HL, tail)
tail = tail.replace("C.lime", "C.toxic")
cues = open('cues_dance.js').read()
tail = tail.replace('captions(t);\n  progressBar(t);', 'captions2(t);')
tail = tail.replace("const TRANS = ['glitch', 'iris', 'slab', 'zoom', 'push', 'glitch', 'slab', 'iris', 'zoom', 'glitch', 'iris'];", "const TRANS = ['glitch', 'zoom', 'push', 'zoom', 'glitch', 'zoom', 'push', 'zoom', 'glitch', 'zoom', 'glitch'];")
tail = re.sub(r"// события для звука\nwindow.getCues = function \(\) \{.*?\n\};\n", cues, tail, flags=re.S)
open('ep_dance.js', 'w').write(head + '\n' + open('scenes_v2.js').read() + '\n' + open('icons_v2.js').read() + '\n' + tail)
