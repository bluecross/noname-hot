import { Is } from "./is.js";
import { Promises } from "./promises.js";
import { rootURL } from "../../noname.js";
import { pinyin, convert, addDict } from "../../node_modules/.pnpm/pinyin-pro@3.28.0/node_modules/pinyin-pro/dist/index.js";
import dictionary from "./pinyins/noname-dict.js";
import { Audio } from "./audio.js";
import { AsyncGeneratorFunction, GeneratorFunction, AsyncFunction, userAgentLowerCase } from "../util/index.js";
import "../util/sandbox.js";
import JSZip from "../../_virtual/index.js";
import { HTMLPoptipElement } from "../library/poptip.js";
import { CacheContext } from "../library/cache/cacheContext.js";
import { lib } from "../library/index.js";
import { ui } from "../ui/index.js";
import { game } from "../game/index.js";
import { _status } from "../status/index.js";
import { security } from "../util/sandbox/security.js";
import { ErrorManager, CodeSnippet } from "../util/sandbox/error.js";
const TYPE_KEY = "a60e024487f63a67c634d782aaaf1127";
class Get {
  is = new Is();
  promises = new Promises();
  Audio = Audio;
  /** 修185：实际加载的 get/index.js 代码修订号；日志/热更面板直接显示，避免把版本号当代码指纹 */
  smartAICodeRev = "4.0.9";
  /**
   * 获取一张延时锦囊牌实际占用的延时栏
   *
   * @param { string | Card | VCard | CardBaseUIData } obj
   * @param { false | Player } [player]
   * @returns { string[] }
   */
  judgeSlots(obj, player) {
    if (typeof obj == "string") {
      obj = { name: obj };
    }
    if (typeof obj != "object" || obj === null) {
      return [];
    }
    const name = get.name(obj, player);
    if (!lib.card[name]) {
      return [];
    }
    const list = [name];
    if (Array.isArray(obj.judgeSlots)) {
      return get.copy(obj.judgeSlots).addArray(list);
    }
    if (lib.card[name].judgeSlots) {
      const judgeSlots = get.copy(lib.card[name].judgeSlots);
      list.addArray(Array.isArray(judgeSlots) ? judgeSlots : [judgeSlots]);
    }
    return list;
  }
  /**
   * 将一组卡牌按花色或颜色分组，生成最终可用于dialog.addNewRow方法的参数列表，用于使用#Player.chooseButton/Player.chooseButtonTarget使用createDialog创建对话框的需要从一组卡牌中选择所有某种颜色/花色的牌的技能，用法可参考手杀曹髦/手杀陆郁生
   * @param {Card[]} cards 要分组的卡牌
   * @param {'suit'|'color'} type 分组类型 目前仅支持'suit'/'color'
   * @param {false | Player} player get.suit/get.color的player参数
   * @returns {Array<Row_Item_Option | Row_Item_Option[]>} 返回一个列表，每一项是一个分组配置（addNewRow方法的参数RowItem）或一对分组配置组成的数组
   */
  addNewRowList(cards, type = "suit", player = false) {
    function createCustom() {
      return function(itemContainer) {
        const { count, type: type2 } = this;
        let link;
        if (type2 === "suit") {
          link = this.suit;
        } else if (type2 === "color") {
          link = this.color;
        }
        itemContainer.link = link;
        Object.setPrototypeOf(itemContainer, lib.element.Button.prototype);
        itemContainer.addEventListener(lib.config.touchscreen ? "touchend" : "click", ui.click.button);
        itemContainer.closest(".dialog").buttons.add(itemContainer);
        itemContainer.buttonid ??= get.id();
        function formatStr(str, type3) {
          if (type3 === "color") {
            return str.replace("红色", '<span style="color: red; ">$&</span>');
          }
          return str.replace(/(?:♥︎|♦︎)/g, '<span style="color: red; ">$&</span>');
        }
        let div = ui.create.div(itemContainer);
        const innerHTML = count ? formatStr(`${get.translation(link)}牌${count}张`, type2) : formatStr(`没有${get.translation(link)}牌`, type2);
        div.css({
          innerHTML,
          position: "absolute",
          width: "100%",
          bottom: "1%",
          height: "35%",
          background: "#352929bf",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "1.2em",
          zIndex: "2"
        });
      };
    }
    let itemContainerCss = {
      border: "solid #c6b3b3 2px",
      minHeight: "100px"
    };
    const groupCards = Object.groupBy(cards, (card) => get[type](card, player));
    if (type == "suit") {
      groupCards.heart ??= [];
      groupCards.diamond ??= [];
      groupCards.spade ??= [];
      groupCards.club ??= [];
    } else if (type == "color") {
      groupCards.red ??= [];
      groupCards.black ??= [];
    }
    const keys = Object.keys(groupCards).sort((a, b) => {
      let arr = [];
      if (type == "suit") {
        arr = lib.suits.slice();
      } else if (type == "color") {
        arr = Object.keys(lib.color);
      }
      return arr.indexOf(a) - arr.indexOf(b);
    });
    const list = [];
    while (keys.length) {
      let key1 = keys.shift();
      let cards1 = groupCards[key1];
      let key2 = keys.shift();
      let cards2 = groupCards[key2];
      if (key2) {
        list.push([
          {
            item: cards1,
            ItemNoclick: true,
            custom: createCustom(),
            itemContainerCss,
            [type]: key1,
            count: cards1.length,
            type
          },
          {
            item: cards2,
            ItemNoclick: true,
            custom: createCustom(),
            itemContainerCss,
            [type]: key2,
            count: cards2.length,
            type
          }
        ]);
      } else {
        list.push({
          item: cards1,
          ItemNoclick: true,
          custom: createCustom(),
          itemContainerCss,
          [type]: key1,
          count: cards1.length,
          type
        });
      }
    }
    return list;
  }
  /**
   * 获取牌的牌面信息
   * @param { Card | VCard | CardBaseUIData } node
   * @param { Player } player
   * @returns { string }
   */
  cardDescription(node, player) {
    let str = "", name = node.name;
    if (lib.translate[name + "_info"]) {
      if (lib.card[name].type && lib.translate[lib.card[name].type]) {
        str += "" + get.translation(lib.card[name].type) + "牌|";
      }
      if (get.subtype(name)) {
        str += "" + get.translation(get.subtype(name)) + "|";
      }
      if (lib.card[name] && lib.card[name].addinfomenu) {
        str += "" + lib.card[name].addinfomenu + "|";
      }
      if (get.subtype(name) == "equip1") {
        let added = false;
        if (lib.card[node.name] && lib.card[node.name].distance) {
          const dist = lib.card[node.name].distance;
          if (dist.attackFrom) {
            added = true;
            str += "攻击范围：" + (-dist.attackFrom + 1) + "|";
          }
        }
        if (!added) {
          str += "攻击范围：1|";
        }
      }
    }
    if (lib.card[name].cardPrompt) {
      str += "" + lib.card[name].cardPrompt(node, player) + "|";
    } else if (lib.translate[name + "_info"]) {
      str += "" + lib.translate[name + "_info"] + "|";
    }
    if (lib.translate[name + "_append"]) {
      str += "" + lib.translate[name + "_append"] + "|";
    }
    if (get.is.yingbianConditional(node)) {
      const yingbianEffects = get.yingbianEffects(node);
      if (!yingbianEffects.length) {
        const defaultYingbianEffect = get.defaultYingbianEffect(node);
        if (lib.yingbian.prompt.has(defaultYingbianEffect)) {
          yingbianEffects.push(defaultYingbianEffect);
        }
      }
      if (yingbianEffects.length) {
        str += `应变：${yingbianEffects.map((value) => lib.yingbian.prompt.get(value)).join("；")}|`;
      }
    }
    return str;
  }
  /**
   * 获取当前事件是由何skill/card事件衍生并生成相应的卡牌信息提示
   * @param {Player} player
   * @param {GameEvent} sourceEvent
   * @returns {GameEvent|string}
   */
  cardsetion(player, sourceEvent) {
    if (game.online) {
      return;
    }
    if (!player && sourceEvent) {
      player = game.me;
    }
    const info = lib.translate;
    const { name, targets, judgestr } = _status.event;
    const playername = get.slimName(player?.name);
    const SeatNum = player.getSeatNum();
    const addSeat = game.hasPlayer2((current) => current != player && get.slimName(current?.name) == playername, true) && typeof SeatNum == "number";
    let border = get.groupnature(get.bordergroup(player?.name));
    let eventInfo = `<span style="font-weight:700"><span data-nature=${border}><span style="letter-spacing:0.1em">${playername}${addSeat ? "[" + SeatNum + "]" : ""}</span></span><br/><span style="color:#FFD700">`;
    let name1 = name, name2 = _status.event.getParent().name, th_skill = false, evt1 = get.event(), evt2 = get.event().getParent();
    if (["lose", "loseAsync"].includes(name) && !lib.skill[name2] && _status.event.getParent(2).name != "die" || name == "gain" && !info[get.event().getParent().name]) {
      name1 = _status.event.getParent(2).name;
      evt1 = _status.event.getParent(2);
      name2 = _status.event.getParent(3).name;
      evt2 = _status.event.getParent(3);
    }
    if (name1 == "compareMultiple" || name2 == "compareMultiple" || name1?.indexOf("Callback") != -1 || name2?.indexOf("Callback") != -1) {
      name1 = _status.event.getParent(4).name;
      evt1 = _status.event.getParent(4);
      name2 = _status.event.getParent(5).name;
      evt2 = _status.event.getParent(5);
    } else if (name1 == "useCard" && name2 == "chooseUseTarget" && !evt1.skill) {
      name1 = _status.event.getParent(2).name;
      evt1 = _status.event.getParent(2);
      name2 = _status.event.getParent(3).name;
      evt2 = _status.event.getParent(3);
    }
    const banned = ["phaseJudge", "equip", "phaseUse"], bannedEvent = ["phase"];
    if (banned.includes(name1) || bannedEvent.includes(evt1.name)) {
      name1 = false;
      evt1 = false;
    }
    if (banned.includes(name2) || bannedEvent.includes(evt2.name)) {
      name2 = false;
      evt2 = false;
    }
    if (name1 && !info[name1]) {
      if (name1.indexOf("equip_") == 0) {
        name1 = name1.slice(6);
      } else if (name1.indexOf("pre_") == 0) {
        name1 = name1.slice(4);
        if (name1.indexOf("_backup") != -1 && !info[name1]) {
          name1 = name1.slice(0, name1.indexOf("_backup"));
        }
      } else if (name1.indexOf("lose_") == 0) {
        name1 = name1.slice(5);
      } else if (name1.indexOf("_lose") != -1 && name1.length - name1.indexOf("_lose") == 5) {
        name1 = name1.slice(0, name1.length - 5);
      }
    }
    if (name2 && !info[name2]) {
      if ((name2 == "chooseToUse" || name2 == "chooseToRespond" || name2 == "_wuxie") && evt2.childEvents) {
        let tempEvt;
        for (let key of evt2.childEvents) {
          if (key.name.indexOf("pre_") == 0) {
            tempEvt = key;
            break;
          }
        }
        if (tempEvt) {
          name2 = tempEvt.name;
        } else if (name2 == "chooseToUse" && info[evt2.getParent().name] && lib.skill[evt2.getParent().name] && !banned.includes(evt2.getParent().name)) {
          evt2 = evt2.getParent();
          name2 = evt2.name;
        }
      }
      if (name2.indexOf("equip_") == 0) {
        name2 = name2.slice(6);
      } else if (name2.indexOf("pre_") == 0) {
        name2 = name2.slice(4);
        if (name2.indexOf("_backup") != -1) {
          name2 = name2.slice(0, name2.indexOf("_backup"));
        }
      } else if (name2.indexOf("lose_") == 0) {
        name2 = name2.slice(5);
      } else if (name2.indexOf("_lose") != -1 && name2.length - name2.indexOf("_lose") == 5) {
        name2 = name2.slice(0, name2.length - 5);
      }
    }
    if (name1 == "useSkill") {
      name1 = get.sourceSkillFor(evt1.skill);
    }
    if (name2 == "useSkill") {
      name2 = get.sourceSkillFor(evt2.skill);
    }
    if (_status.event.skill) {
      let skill = _status.event.skill;
      if (info[get.sourceSkillFor(skill)]) {
        th_skill = true;
        eventInfo += info[get.sourceSkillFor(skill)];
        if (sourceEvent) {
          return _status.event;
        }
      }
    } else if (name1 && info[name1] || evt1.skill && info[get.sourceSkillFor(evt1.skill)]) {
      if (name1 && info[name1]) {
        if (lib.card[name1] && evt1.card && evt1.card.nature && info[evt1.card.nature]) {
          eventInfo += info[evt1.card.nature];
        }
        eventInfo += info[name1];
      } else {
        eventInfo += info[get.sourceSkillFor(evt1.skill)];
      }
      th_skill = true;
      if (sourceEvent) {
        return evt1;
      }
    } else if (name2 && info[name2] || evt2.skill && info[get.sourceSkillFor(evt2.skill)]) {
      if (name2 && info[name2]) {
        if (lib.card[name2] && evt2.card && evt2.card.nature && info[evt2.card.nature]) {
          eventInfo += info[evt2.card.nature];
        }
        eventInfo += info[name2];
      } else {
        eventInfo += info[get.sourceSkillFor(evt2.skill)];
      }
      th_skill = true;
      if (sourceEvent) {
        return evt2;
      }
    }
    eventInfo += "</span>";
    if (sourceEvent) {
      return false;
    }
    switch (name) {
      case "chooseToCompare": {
        eventInfo += "拼点";
        break;
      }
      case "phaseJudge": {
        let card = _status.event.card;
        let cardName = card.viewAs || card.name;
        eventInfo += get.translation(cardName);
        break;
      }
      case "useCard": {
        eventInfo += "使用";
        break;
      }
      case "lose": {
        let event = _status.event, evt = event.getParent();
        if (event.type && event.type == "discard") {
          eventInfo += "弃置";
        } else if (event.getParent(2).name == "recast" && event.getParent(3).name != "_recasting") {
          eventInfo += "重铸";
        }
        break;
      }
      case "loseAsync": {
        let event = _status.event;
        if (event.type && event.type == "discard") {
          eventInfo += "弃置";
        }
        break;
      }
      case "useSkill": {
        let skill = _status.event.skill;
        break;
      }
      case "respond": {
        eventInfo += "打出";
        break;
      }
      case "judge": {
        eventInfo += (!th_skill && judgestr ? judgestr : "") + "判定";
        break;
      }
    }
    eventInfo += "</span>";
    return eventInfo;
  }
  /**
   * 返回牌名“【XXX】”形式的数组
   * @param { Function } [filter]
   * @returns { string[] }
   */
  cardTranslation(filter = lib.filter.all) {
    let list = [];
    if (get["#cardTranslation"]) {
      list = get["#cardTranslation"];
    } else {
      for (const key in lib.cardPack) {
        list.addArray(lib.cardPack[key]);
      }
      get["#cardTranslation"] = list;
    }
    return list.filter(filter).map((c) => `【${get.translation(c)}】`);
  }
  /**
   * 获取装备牌对应的技能
   * @param { Card[]|VCard[] } cards
   * @returns { any[] }
   */
  skillsFromEquips(cards) {
    return cards.reduce((skills, card) => {
      if (Array.isArray(card.skills)) {
        skills.addArray(card.skills);
        return skills;
      }
      const info = get.info(card, false);
      if (info.skills) {
        skills.addArray(info.skills);
      }
      return skills;
    }, []);
  }
  /**
   * 将一个传统格式的character转化为Character对象格式
   * @param { Array|Object|import("../library/element/character").Character } data
   * @returns {import("../library/element/character").Character}
   */
  convertedCharacter(data) {
    if (!(data instanceof lib.element.Character)) {
      return new lib.element.Character(data);
    }
    return data;
  }
  /**
   * 返回 VCard[] 形式的所有牌，用于印卡将遍历
   * @param {Function} [filter]
   * @returns {string[][]}
   */
  inpileVCardList(filter) {
    let list = [];
    for (const name of lib.inpile) {
      const type = get.type(name);
      const info = [type, "", name];
      if (!filter || filter(info)) {
        list.push(info);
      }
      if (name == "sha") {
        for (const nature of lib.inpile_nature) {
          const info2 = [type, "", name, nature];
          if (!filter || filter(info2)) {
            list.push(info2);
          }
        }
      }
    }
    return list;
  }
  /**
   * 根据(Player的)座次数n（从1开始）获取对应的“n号位”翻译
   * @param {number | Player} seat
   * @returns { string }
   */
  seatTranslation(seat) {
    if (get.itemtype(seat) === "player") {
      seat = seat.getSeatNum() - 1;
    }
    return `${get.cnNumber(seat + 1, true)}号位`;
  }
  /**
   * @param {number} numberOfPlayers
   * @returns {string[]}
   */
  identityList(numberOfPlayers) {
    const modeConfig = lib.config.mode_config;
    if (modeConfig) {
      const identityConfig = modeConfig.identity;
      if (identityConfig) {
        const identityLists = identityConfig.identity;
        if (identityLists) {
          const identityList = identityLists[numberOfPlayers - 2];
          if (Array.isArray(identityList)) {
            return identityList.slice();
          }
        }
      }
    }
    const numberOfPlayersExceptLord = numberOfPlayers - 1, numberOfLoyalists = Math.round(numberOfPlayersExceptLord * 3 / 9), numberOfSpys = Math.round(numberOfPlayersExceptLord * 2 / 9);
    return ["zhu"].concat(
      Array.from(
        {
          length: numberOfLoyalists
        },
        () => "zhong"
      ),
      Array.from(
        {
          length: numberOfSpys
        },
        () => "nei"
      ),
      Array.from(
        {
          length: numberOfPlayersExceptLord - numberOfLoyalists - numberOfSpys
        },
        () => "fan"
      )
    );
  }
  /**
   * Generate an object URL from the Base64-encoded octet stream
   *
   * 从Base64编码的八位字节流生成对象URL
   */
  objectURL(octetStream) {
    const objectURLMap = lib.objectURL;
    if (objectURLMap.has(octetStream)) {
      return objectURLMap.get(octetStream);
    }
    const objectURL = URL.createObjectURL(new Blob([Uint8Array.from(atob(octetStream.replace(/^data:[\s\S]*\/[\s\S]*;base64,/, "")), (character) => character.charCodeAt())]));
    objectURLMap.set(octetStream, objectURL);
    return objectURL;
  }
  /**
   * Get the card name length
   *
   * 获取此牌的字数
   * @param { Card } card
   * @param { Player } [player]
   * @returns { number }
   */
  cardNameLength(card, player) {
    const actualCardName = lib.actualCardName, name = get.translation(typeof card == "string" ? card : get.name(card, player));
    return (actualCardName.has(name) ? actualCardName.get(name) : name).length;
  }
  //Yingbian
  //应变
  /**
   * Get the Yingbian conditions (of the card)
   *
   * 获取（此牌的）应变条件
   */
  yingbianConditions(card) {
    return get.complexYingbianConditions(card).concat(get.simpleYingbianConditions(card));
  }
  complexYingbianConditions(card) {
    const complexYingbianConditions = Array.from(lib.yingbian.condition.complex.keys());
    return card ? complexYingbianConditions.filter((value) => get.cardtag(card, `yingbian_${value}`)) : complexYingbianConditions;
  }
  simpleYingbianConditions(card) {
    const simpleYingbianConditions = Array.from(lib.yingbian.condition.simple.keys());
    return card ? simpleYingbianConditions.filter((value) => get.cardtag(card, `yingbian_${value}`)) : simpleYingbianConditions;
  }
  /**
   * Get the Yingbian effects (of the card)
   *
   * 获取（此牌的）应变效果
   */
  yingbianEffects(card) {
    const yingbianEffects = Array.from(lib.yingbian.effect.keys());
    return card ? yingbianEffects.filter((value) => get.cardtag(card, `yingbian_${value}`)) : yingbianEffects;
  }
  /**
   * Get the default Yingbian effect of the card
   *
   * 获取此牌的默认应变效果
   */
  defaultYingbianEffect(card) {
    const info = get.info(card);
    return info && info.defaultYingbianEffect || null;
  }
  /**
   * 优先度判断
   * @param { string } skill
   * @returns { number }
   */
  priority(skill) {
    const info = get.info(skill);
    if (!info) {
      return 0;
    }
    if ("_priority" in info) {
      return info._priority;
    }
    let priority = 0;
    if (info.priority) {
      priority = info.priority * 100;
    }
    if (info.silent) {
      priority++;
    }
    if (info.equipSkill) {
      priority -= 25;
    }
    if (info.cardSkill) {
      priority -= 50;
    }
    if (info.ruleSkill) {
      priority -= 75;
    }
    info._priority = priority;
    return priority;
  }
  /**
   * 新装备栏相关
   *
   * 获取一张装备牌实际占用的装备栏(君曹操六龙)
   *
   * 用法同{@link subtype}，返回数组
   *
   * @param { string | Card | VCard | CardBaseUIData } obj
   * @param { false | Player } [player]
   * @returns { string[] }
   */
  subtypes(obj, player) {
    if (typeof obj == "string") {
      obj = { name: obj };
    }
    if (typeof obj != "object" || obj === null) {
      return [];
    }
    if (Array.isArray(obj.subtypes)) {
      return get.copy(obj.subtypes);
    }
    var name = get.name(obj, player);
    if (!lib.card[name]) {
      return [];
    }
    if (lib.card[name].subtypes) {
      const subtypes = get.copy(lib.card[name].subtypes);
      return subtypes;
    } else if (lib.card[name].subtype) {
      const subtype = lib.card[name].subtype;
      return [subtype];
    }
    return [];
  }
  //装备栏 END
  /**
   * @param {string} chinese
   * @param {boolean|undefined} withTone
   * @returns { any[] }
   */
  pinyin(chinese, withTone) {
    let result = [];
    const pinyins = lib.pinyins;
    if (pinyins && pinyins[chinese] && Array.isArray(pinyins[chinese])) {
      result = pinyins[chinese].slice(0);
    } else {
      result = pinyin(chinese, { type: "array" });
    }
    if (withTone === false) {
      result = convert(result, { format: "toneNone" });
    }
    return result;
  }
  /**
   * @param { string } str
   * @returns { string }
   */
  yunmu(str) {
    if (lib.pinyins._metadata.zhengtirendu.includes(convert(str, { format: "toneNone" }))) {
      return "-" + str[str.length - 1];
    }
    for (let i of lib.pinyins._metadata.shengmu) {
      if (str.startsWith(i)) {
        str = str.slice(i.length);
        if (str[0] == "u" && lib.pinyins._metadata.special_shengmu.includes(i)) {
          str = "ü" + str.slice(1);
        }
        break;
      }
    }
    if (str.length > 0) {
      for (let i in lib.pinyins._metadata.feijiemu) {
        if (str[0] == i) {
          let goon = false;
          for (let j of lib.pinyins._metadata.feijiemu[i]) {
            if (str.startsWith(j)) {
              goon = true;
            }
          }
          if (!goon) {
            str = str.slice(1);
          }
          break;
        }
      }
    }
    return str;
  }
  /**
   * 用于将参数转换为字符串，作为缓存的key。
   */
  paramToCacheKey() {
    var str = "";
    for (var arg of arguments) {
      if (arg === null || arg === void 0) {
        str += arg + "-";
        continue;
      }
      if (arg.playerid) {
        str += "p:" + arg.playerid;
      } else if (arg.cardid) {
        str += "c:" + arg.cardid;
      } else if (arg.name) {
        str += "n:" + arg.name;
      } else {
        str += "s:" + arg;
      }
      str += "-";
    }
    return str;
  }
  /**
   * @param { string } str
   * @returns { string|null }
   */
  yunjiao(str) {
    str = convert(str, { format: "toneNone" });
    if (lib.pinyins._metadata.zhengtirendu.includes(str)) {
      str = "-" + str[str.length - 1];
    } else {
      for (let i of lib.pinyins._metadata.shengmu) {
        if (str.startsWith(i)) {
          str = str.slice(i.length);
          if (str[0] == "u" && lib.pinyins._metadata.special_shengmu.includes(i)) {
            str = "ü" + str.slice(1);
          }
          break;
        }
      }
    }
    for (let i in lib.pinyins._metadata.yunjiao) {
      if (lib.pinyins._metadata.yunjiao[i].includes(str)) {
        return i;
      }
    }
    return null;
  }
  /**
   * @param { string } skill
   * @param { Player } player
   * @returns { string[] }
   */
  skillCategoriesOf(skill, player) {
    const list = [], info = get.info(skill);
    if (!info) {
      return list;
    }
    if (get.is.locked(skill, player)) {
      list.add("锁定技");
    }
    if (info.zhuSkill) {
      list.add("主公技");
    }
    if (info.limited) {
      list.add("限定技");
    }
    if (info.juexingji) {
      list.add("觉醒技");
    }
    if (get.is.zhuanhuanji(skill, player)) {
      list.add("转换技");
    }
    if (info.hiddenSkill) {
      list.add("隐匿技");
    }
    if (info.clanSkill) {
      list.add("宗族技");
    }
    if (info.groupSkill) {
      list.add("势力技");
    }
    if (info.dutySkill) {
      list.add("使命技");
    }
    if (info.chargeSkill) {
      list.add("蓄力技");
    }
    if (info.zhenfa) {
      list.add("阵法技");
    }
    if (info.mainSkill) {
      list.add("主将技");
    }
    if (info.viceSkill) {
      list.add("副将技");
    }
    if (info.lordSkill) {
      list.add("君主技");
    }
    if (info.chargingSkill) {
      list.add("蓄能技");
    }
    if (info.charlotte) {
      list.add("Charlotte");
    }
    if (info.sunbenSkill) {
      list.add("昂扬技");
    }
    if (info.persevereSkill) {
      list.add("持恒技");
    }
    if (info.transformSkill) {
      list.add("变身技");
    }
    if (info.comboSkill) {
      list.add("连招技");
    }
    if (info.feedPigSkill) {
      list.add("威主技");
    }
    if (get.is.qidingSkill(skill, player)) {
      list.add("契定技");
    }
    if (info.categories) {
      list.addArray(info.categories(skill, player));
    }
    return list;
  }
  numOf(obj, item) {
    return obj.filter((element) => element == item).length;
  }
  connectNickname() {
    return typeof lib.config.connect_nickname == "string" ? lib.config.connect_nickname.slice(0, 12) : "无名玩家";
  }
  /**
   * 返回智囊牌名组成的数组
   * @param { Function | boolean } [filter]
   * @returns { String[] }
   */
  zhinangs(filter) {
    var list = (_status.connectMode ? lib.configOL : lib.config).zhinang_tricks;
    if (!list || !list.filter || !list.length) {
      return get.inpile("trick", "trick").randomGets(3);
    }
    if (filter === false) {
      return list.slice(0);
    }
    list = list.filter((card) => lib.inpile.includes(card));
    if (list.length) {
      return list;
    }
    return get.inpile("trick", "trick").randomGets(3);
  }
  /**
   * 用于获取武将的姓氏和名字
   * @param { string } str 武将ID
   * @param { string | undefined } [defaultSurname] 默认姓氏
   * @param { string | undefined } [defaultName] 默认名字，为空则设“某”
   * @returns { Array } 返回由[姓氏, 名字]组成的数组
   */
  characterSurname(str, defaultSurname, defaultName) {
    const info = get.character(str).names;
    if (!info) {
      let rawName = get.rawName(str);
      return [[rawName[0], rawName.slice(1)]];
    }
    let infoarr = info.split("-");
    let names = [];
    for (let i = 0; i < infoarr.length; i++) {
      let name = infoarr[i].split("|");
      if (name[0] === "null") {
        name[0] = defaultSurname || "";
      }
      if (name[1] === "null") {
        name[1] = defaultName || "某";
      }
      names.push([name[0], name[1]]);
    }
    return names;
  }
  /**
   * 获取角色称号，默认返回纯文本
   * @param {Player|string} name 玩家对象或角色名
   * @param {boolean} [name2=false] 是否返回玩家副将的称号
   * @param {boolean} [plainText=true] 是否返回纯文本
   * @returns {string} 称号
   */
  characterTitle(player, name2 = false, plainText = true) {
    if (get.itemtype(player) == "player") {
      player = name2 ? player.name2 : player.name;
    }
    let characterTitle = lib.characterTitle[player] || "";
    if (plainText) {
      if (characterTitle.startsWith("#")) {
        characterTitle = characterTitle.slice(2);
      }
      return get.plainText(characterTitle);
    }
    return characterTitle;
  }
  /**
   * 返回角色对应的原角色
   * @param { string } str
   * @returns { string }
   * @example
   * //以界曹操为例
   * get.sourceCharacter("re_caocao") == "caocao"
   */
  sourceCharacter(str) {
    if (str) {
      for (var i in lib.characterReplace) {
        if (lib.characterReplace[i].includes(str)) {
          return i;
        }
      }
    }
    return str;
  }
  /**
   * 返回玩家是否处于幸运星状态
   * @param { Player } player
   * @returns { boolean }
   */
  isLuckyStar(player) {
    if (player && player.hasSkillTag("luckyStar")) {
      return true;
    }
    if (_status.connectMode) {
      return false;
    }
    return (!player || player == game.me || player.isUnderControl()) && lib.config.lucky_star == true;
  }
  infoHp(hp) {
    if (typeof hp == "number") {
      return hp;
    } else if (typeof hp == "string") {
      if (hp.includes("/")) {
        const num = hp.split("/")[0];
        if (num) {
          if (num == "Infinity" || num == "∞") {
            return Infinity;
          } else {
            return parseInt(num);
          }
        }
      } else if (hp == "Infinity" || hp == "∞") {
        return Infinity;
      }
    }
    return 0;
  }
  infoMaxHp(hp) {
    if (typeof hp == "number") {
      return hp;
    } else if (typeof hp == "string") {
      if (hp.includes("/")) {
        const num = hp.split("/")[1];
        if (num) {
          if (num == "Infinity" || num == "∞") {
            return Infinity;
          } else {
            return parseInt(num);
          }
        }
      } else if (hp == "Infinity" || hp == "∞") {
        return Infinity;
      }
    }
    return 0;
  }
  infoHujia(hp) {
    if (typeof hp == "string" && hp.includes("/")) {
      const num = hp.split("/")[2];
      if (num) {
        if (num == "Infinity" || num == "∞") {
          return Infinity;
        } else {
          return parseInt(num);
        }
      }
    }
    return 0;
  }
  /**
   * 获取牌堆底的牌
   * @param { number } [num = 1] 默认为1
   * @param { boolean } [putBack] 是否放回牌堆底
   * @returns { Card[] | Card } num为0返回Card，否则返回Cards
   */
  bottomCards(num, putBack) {
    if (_status.waitingForCards) {
      ui.create.cards.apply(ui.create, _status.waitingForCards);
      delete _status.waitingForCards;
    }
    var list = [];
    if (typeof num != "number") {
      num = 1;
    }
    if (num <= 0) {
      return [];
    }
    while (num--) {
      if (ui.cardPile.hasChildNodes() == false) {
        game.washCard();
      }
      if (ui.cardPile.hasChildNodes() == false) {
        game.over("平局");
        return [];
      }
      var cardx = ui.cardPile.removeChild(ui.cardPile.lastChild);
      cardx.original = "c";
      list.push(cardx);
    }
    if (putBack) {
      for (let i = list.length - 1; i >= 0; i--) {
        ui.cardPile.appendChild(list[i]);
      }
    }
    game.updateRoundNumber();
    return list;
  }
  /**
   * 返回本回合进入[过]弃牌堆的牌
   * @returns { Card[] }
   */
  discarded() {
    return game.getGlobalHistory("everything", (evt) => {
      if (!evt.cards?.length) {
        return false;
      }
      return evt.name === "cardsDiscard" || evt.position == ui.discardPile;
    }).reduce((cards, evt) => cards.addArray(evt.cards), []);
  }
  cardOffset() {
    var x = ui.arena.getBoundingClientRect();
    var y = ui.window.getBoundingClientRect();
    return -y.width / 2 + (x.left + x.width / 2);
  }
  colorspan(str) {
    if (str[0] == "#") {
      var color;
      switch (str[1]) {
        case "r":
          color = "fire";
          break;
        case "p":
          color = "legend";
          break;
        case "b":
          color = "blue";
          break;
        case "g":
          color = "green";
          break;
        default:
          return str.slice(2);
      }
      return '<span class="' + color + "text " + color + 'auto">' + str.slice(2) + "</span>";
    }
    return str;
  }
  /**
   * 设置事件的提示文本；已有主提示时写入副提示。
   *
   * @param { GameEvent } next - 需要设置提示文本的事件
   * @param { string } str - 提示文本；以"###"开头时可拆分为prompt和prompt2
   * @returns { void }
   */
  evtprompt(next, str) {
    if (next.prompt) {
      next.set("prompt2", str);
    } else {
      if (str.startsWith("###")) {
        const prompts = str.slice(3).split("###");
        if (prompts[0]) {
          next.set("prompt", prompts[0]);
        }
        if (prompts[1]) {
          next.set("prompt2", prompts[1]);
        }
      } else {
        next.set("prompt", str);
      }
    }
  }
  /**
   * 将一张牌或虚拟牌数据转为对应的虚拟牌。
   *
   * @param { Card | VCard | CardBaseUIData } card - 要转换的牌或虚拟牌数据
   * @param { Card[] } [cards] - 组成虚拟牌的实体牌
   * @param { Player | false } [owner] - 获取牌面信息时参考的玩家
   * @returns { VCard } 转换后的虚拟牌；单参数传入VCard时直接返回原对象
   */
  autoViewAs(card, cards, owner) {
    if (arguments.length === 1 && card instanceof lib.element.VCard) {
      return card;
    }
    return new lib.element.VCard(card, cards, void 0, void 0, owner);
  }
  /**
   * @deprecated
   */
  _autoViewAs(card, cards) {
    var info = get.info(card);
    if (info.autoViewAs) {
      if (cards === false) {
        return {
          name: info.autoViewAs
        };
      } else if (Array.isArray(cards)) {
        return {
          name: info.autoViewAs,
          cards: cards.slice(0)
        };
      } else if (get.itemtype(card) == "card") {
        return {
          name: info.autoViewAs,
          cards: [card]
        };
      } else {
        return {
          name: info.autoViewAs,
          suit: card.suit,
          number: card.number,
          nature: card.nature
        };
      }
    } else {
      if (card.isCard || get.itemtype(card) == "card") {
        var next = {
          name: get.name(card),
          suit: get.suit(card),
          number: get.number(card),
          nature: get.nature(card),
          isCard: true,
          cardid: card.cardid,
          wunature: card.wunature,
          storage: get.copy(card.storage),
          cards: get.copy(card.cards)
        };
        if (get.itemtype(cards) == "cards" && !card.cards) {
          next.cards = cards.slice(0);
        } else if (get.itemtype(card) == "card") {
          next.cards = [card];
        }
        return next;
      } else if (get.is.object(card) && get.itemtype(cards) == "cards" && !card.cards) {
        card = get.copy(card);
        card.cards = cards.slice(0);
      }
      return card;
    }
  }
  /**
   * 用于`get.max`和`get.min`的内部函数，感谢Javascript已经有了真正的私有化。
   *
   * 考虑到该函数不会暴露出去，干脆不考虑命名规范了，怎么申必怎么来。
   *
   * @param { any[] } list
   * @param { string | ((item: any) => number)} func
   * @param { "item" | "list" | undefined } type
   * @param { number } sign - 正为max，负为min
   */
  static #_extreme(list, func, type, sign) {
    if (typeof func === "string") {
      const key = func;
      func = (item) => item[key];
    }
    if (!list.length) {
      if (type === "list") {
        return [];
      }
      if (type === "item") {
        return void 0;
      }
      return func(void 0);
    }
    let result = list[0];
    let extreme = func(result);
    if (type === "list") {
      const resultList = [result];
      for (let i = 1; i < list.length; i++) {
        const item = list[i];
        const value = func(item);
        const compared = sign * (value - extreme);
        if (compared > 0) {
          extreme = value;
          resultList.length = 0;
          resultList.push(item);
        } else if (value == extreme) {
          resultList.push(item);
        }
      }
      return resultList;
    }
    for (let i = 1; i < list.length; i++) {
      const item = list[i];
      const value = func(item);
      if (sign * (value - extreme) > 0) {
        result = item;
        extreme = value;
      }
    }
    return type === "item" ? result : extreme;
  }
  /**
   * 获取列表中指定数值最大的结果。
   *
   * @template T
   * @overload
   * @param { T[] } list - 待比较的列表
   * @param { string | ((item: T) => number) } func - 用于取数值的属性名或函数
   * @returns { number | undefined }
   *
   * @template T
   * @overload
   * @param { T[] } list - 待比较的列表
   * @param { string | ((item: T) => number) } func - 用于取数值的属性名或函数
   * @param { "item" } type - 返回最大项
   * @returns { T | undefined }
   *
   * @template T
   * @overload
   * @param { T[] } list - 待比较的列表
   * @param { string | ((item: T) => number) } func - 用于取数值的属性名或函数
   * @param { "list" } type - 返回所有并列最大项
   * @returns { T[] }
   */
  max(list, func, type) {
    return Get.#_extreme(list, func, type, 1);
  }
  /**
   * 获取列表中指定数值最小的结果。
   *
   * @template T
   * @overload
   * @param { T[] } list - 待比较的列表
   * @param { string | ((item: T) => number) } func - 用于取数值的属性名或函数
   * @returns { number | undefined }
   *
   * @template T
   * @overload
   * @param { T[] } list - 待比较的列表
   * @param { string | ((item: T) => number) } func - 用于取数值的属性名或函数
   * @param { "item" } type - 返回最小项
   * @returns { T | undefined }
   *
   * @template T
   * @overload
   * @param { T[] } list - 待比较的列表
   * @param { string | ((item: T) => number) } func - 用于取数值的属性名或函数
   * @param { "list" } type - 返回所有并列最小项
   * @returns { T[] }
   */
  min(list, func, type) {
    return Get.#_extreme(list, func, type, -1);
  }
  /**
   * 获取一张装备牌的兵主
   * @param { string | Card | VCard  } name
   * @returns {String[]}
   */
  bingzhu(name) {
    if (typeof name != "string") {
      name = get.name(name);
    }
    const list = [], info = lib.card[name];
    if (lib.cardBingzhu[name]) {
      list.addArray(lib.cardBingzhu[name]);
    }
    if (info.derivation) {
      const names = get.characterSurname(info.derivation).map((list2) => list2.join(""));
      list.addArray(names);
    }
    if (info.bingzhu) {
      list.addArray(info.bingzhu);
    }
    return list.filter((surname) => surname !== "某");
  }
  /**
   * @overload
   * @param { string } name
   * @returns { import("../library/element/character").Character }
   */
  /**
   * @template { 0 | 1 | 2 | 3 | 4 } T
   * @overload
   * @param { string } name
   * @param { T } num
   * @returns { Character[T] }
   */
  character(name, num) {
    let info = lib.character[name];
    if (!info) {
      const pack = Object.keys(lib.characterPack).find((pack2) => name in lib.characterPack[pack2]);
      if (pack) {
        info = lib.characterPack[pack][name];
      }
    }
    if (typeof num === "number") {
      if (!info) {
        info = [];
      }
      if (info[num]) {
        return info[num];
      }
      if (num === 3 || num === 4) {
        return [];
      }
      return;
    }
    return get.convertedCharacter(info || { isNull: true });
  }
  characterInitFilter(name) {
    const info = get.character(name);
    if (!info) {
      return [];
    }
    return info.initFilters || [];
  }
  /**
   * 返回武将介绍
   * @param { string } name
   * @returns { string }
   */
  characterIntro(name) {
    if (lib.characterIntro[name]) {
      return lib.characterIntro[name];
    }
    var tags = get.character(name, 4);
    if (tags) {
      for (var i = 0; i < tags.length; i++) {
        if (tags[i].startsWith("des:")) {
          return tags[i].slice(4);
        }
      }
    }
    while (name.includes("_") && !lib.characterIntro[name]) {
      name = name.slice(name.indexOf("_") + 1);
    }
    if (lib.characterIntro[name]) {
      return lib.characterIntro[name];
    }
    return "暂无武将介绍";
  }
  bordergroup(info, raw) {
    if (typeof info == "string") {
      info = get.character(info);
    }
    if (info.groupBorder) {
      return info.groupBorder;
    }
    return raw ? "" : info.group || "";
  }
  groupnature(group, method) {
    var nature = lib.groupnature[group];
    if (!nature) {
      return "";
    }
    if (method == "raw") {
      return nature;
    }
    return nature + "mm";
  }
  /**
   * Get the source of the skill or event
   *
   * 获取一个技能或事件的某个属性的源技能
   * @param { string | Object } skill - 传入的技能或事件
   * @param { string } [text] - 要获取的属性（不填写默认获取sourceSkill）
   * @returns { string }
   */
  sourceSkillFor(skill, text) {
    if (!text) {
      text = "sourceSkill";
    }
    if (typeof skill !== "string") {
      skill = skill[text] || skill.skill;
    }
    let info = lib.skill[skill];
    while (true) {
      if (!info || typeof info[text] !== "string") {
        break;
      }
      skill = info[text];
      info = lib.skill[skill];
    }
    return skill;
  }
  /**
   * 判定数字的正负，若num大于0，返回1，若num小于0，返回-1，若num等于0，返回0
   * @param { number } num
   * @returns { 1 | -1 | 0 }
   */
  sgn(num) {
    if (num > 0) {
      return 1;
    }
    if (num < 0) {
      return -1;
    }
    return 0;
  }
  /**
   * 生成随机数，若存在num2，返回num到num2之间的随机数，否则返回0到num之间的随机数
   * @param { number } num
   * @param { number } [num2]
   * @returns { number }
   */
  rand(num, num2) {
    if (typeof num2 == "number") {
      return num + Math.floor(Math.random() * (num2 - num + 1));
    } else {
      return Math.floor(Math.random() * num);
    }
  }
  sort(arr, method, arg) {
    return method == "seat" ? arr.sortBySeat(arg) : void 0;
  }
  /**
   * 返回一个按座次排序的玩家数组
   * @param { Player[] } arr
   * @param { Player } target
   * @returns { Player[] }
   */
  sortSeat(arr, target) {
    return arr.sortBySeat(target);
  }
  /**
   * @param { (zip: JSZip) => any } callback
   */
  zip(callback) {
    callback(new JSZip());
  }
  delayx(num, max) {
    if (typeof num != "number") {
      num = 1;
    }
    if (typeof max != "number") {
      max = Infinity;
    }
    switch (lib.config.game_speed) {
      case "vslow":
        return Math.min(max, 2.5 * num);
      case "slow":
        return Math.min(max, 1.5 * num);
      case "fast":
        return Math.min(max, 0.7 * num);
      case "vfast":
        return Math.min(max, 0.4 * num);
      case "vvfast":
        return Math.min(max, 0.2 * num);
      default:
        return Math.min(max, num);
    }
  }
  /**
   * 返回发动技能时的询问提示文本。
   *
   * @param { string } skill - 技能名
   * @param { Player } [target] - 技能目标
   * @param { Player } [player] - 发动技能的玩家，默认取当前事件玩家
   * @returns { string }
   */
  prompt(skill, target, player) {
    player ??= get.player();
    if (target) {
      let str = get.translation(target);
      if (target === player) {
        str += "（你）";
      }
      return `是否对${str}发动【${get.skillTranslation(skill, player)}】？`;
    }
    return `是否发动【${get.skillTranslation(skill, player)}】？`;
  }
  /**
   * 返回发动技能时的询问提示文本，并在存在技能描述时附加描述。
   *
   * @param { string } skill - 技能名
   * @param { Player } [target] - 技能目标
   * @param { Player } [player] - 发动技能的玩家，默认取当前事件玩家
   * @returns { string }
   */
  prompt2(skill, target, player) {
    const str = get.prompt(skill, target, player);
    if (!lib.translate[`${skill}_info`]) {
      return str;
    }
    return `###${str}###${lib.translate[`${skill}_info`]}`;
  }
  url(master) {
    var url = lib.config.updateURL || lib.updateURL;
    if (url[url.length - 1] != "/") {
      url += "/";
    }
    if (master != "nodev") {
      return url + "master/";
    } else {
      return url + "v" + lib.version + "/";
    }
  }
  round(num, f) {
    var round = Math.pow(10, f);
    return Math.round(num * round) / round;
  }
  playerNumber() {
    var num;
    if (_status.brawl && _status.brawl.playerNumber) {
      num = _status.brawl.playerNumber;
    } else {
      num = get.config("player_number");
    }
    return parseInt(num) || 2;
  }
  benchmark(func1, func2, iteration, arg) {
    var tic, toc;
    var key1, key2;
    if (!arg) {
      arg = [];
    }
    if (Array.isArray(func2)) {
      key1 = func2[0];
      key2 = func2[1];
    } else if (typeof func2 == "string") {
      key1 = func2;
      func2 = iteration || 100;
    } else if (typeof func2 == "number") {
      arg = iteration || arg;
      iteration = func2;
    }
    tic = get.utc();
    for (var i = 0; i < iteration; i++) {
      if (key1) {
        func1[key1](arg.randomGet());
      } else {
        func1(arg.randomGet());
      }
    }
    toc = get.utc();
    if (typeof func2 == "number") {
      return toc - tic;
    }
    console.log("time1: " + (toc - tic));
    tic = get.utc();
    for (var i = 0; i < iteration; i++) {
      if (key2) {
        func1[key2](arg.randomGet());
      } else {
        func2(arg.randomGet());
      }
    }
    toc = get.utc();
    console.log("time2: " + (toc - tic));
  }
  /**
   * 此方法仅用作将技能/卡牌代码转为字符串，返回值无法直接进行反序列化
   * @param { any } obj
   * @param { number } [level = 0]
   * @param { boolean } [keepMethodSyntax = false] 是否保留对象方法的语法
   */
  stringify(obj, level = 0, keepMethodSyntax = false) {
    let indent = "";
    for (let i = 0; i < level; i++) {
      indent += "    ";
    }
    try {
      if (get.objtype(obj) === "object") {
        let str = "{\n";
        for (const key in obj) {
          let keyString = (/[^a-zA-Z]/.test(key) ? `"${key}"` : key) + ": ";
          const isFunctionMethod = get.is.functionMethod(obj, key);
          const valueString = get.stringify(obj[key], level + 1, isFunctionMethod);
          if (isFunctionMethod) {
            keyString = "";
          }
          str += indent + "    " + keyString + valueString + ",\n";
        }
        str += indent + "}";
        return str;
      } else if (typeof obj === "function") {
        let str = obj.toString().replace(/\t/g, "    ");
        if (!keepMethodSyntax) {
          if (obj instanceof AsyncGeneratorFunction) {
            str = str.replace(/^async\s*\*\s*(?=[\w$]+\s*\()/, "async function* ");
          } else if (obj instanceof GeneratorFunction) {
            str = str.replace(/^\*\s*(?=[\w$]+\s*\()/, "function* ");
          } else if (obj instanceof AsyncFunction) {
            str = str.replace(/^async\s+(?!function\b)(?=[\w$]+\s*\()/, "async function ");
          } else if (!/^(?:function|class)\b/.test(str)) {
            str = str.replace(/^(?:get|set)\s+(?=[\w$]+\s*\()/, "function ").replace(/^(?=[\w$]+\s*\()/, "function ");
          }
        }
        let lastLine = str.slice(str.lastIndexOf("\n"));
        let originIndent = Math.floor((/\S/.exec(lastLine)?.index ?? lastLine.length) / 4);
        for (let i = 0; i < Math.abs(originIndent - level); i++) {
          if (originIndent >= level) {
            str = str.replace(/\n {4}/g, "\n");
          } else {
            str = str.replace(/\n/g, "\n    ");
          }
        }
        return str;
      } else if (Array.isArray(obj)) {
        const rand = parseInt(get.id());
        obj = obj.map((i) => i === Infinity ? rand : i === -Infinity ? -rand : i);
        return JSON.stringify(obj).replace(new RegExp(rand.toString(), "g"), "Infinity");
      } else {
        if (obj === Infinity) {
          return "Infinity";
        }
        if (obj === -Infinity) {
          return "-Infinity";
        }
        return JSON.stringify(obj);
      }
    } catch (e) {
      return "";
    }
  }
  /**
   * 深拷贝函数（虽然只处理了部分情况）
   *
   * 除了普通的Object和NullObject，均不考虑自行赋值的数据，但会原样将Symbol复制过去
   *
   * @template T
   * @param {T} obj - 要复制的对象，若不是对象则直接返回原值
   * @param {boolean} [copyKeyDeep = false] - 是否深复制`Map`的`key`
   * @param {WeakMap<object, unknown>} [map] - 拷贝用的临时存储，用于处理循环引用（请勿自行赋值）
   * @returns {T} - 深拷贝后的对象，若传入值不是对象则为传入值
   */
  copy(obj, copyKeyDeep = false, map = /* @__PURE__ */ new WeakMap()) {
    const getType = (obj2) => Object.prototype.toString.call(obj2);
    const canTranverse = {
      "[object Map]": true,
      "[object Set]": true,
      "[object Object]": true,
      "[object Array]": true,
      "[object Arguments]": true,
      "[object Date]": true
    };
    if (typeof obj !== "object" || obj === null || !canTranverse[getType(obj)]) {
      return obj;
    }
    if (map.has(obj)) {
      return map.get(obj);
    }
    const constructor = obj.constructor;
    const target = constructor ? Array.isArray(obj) || obj instanceof Map || obj instanceof Set || constructor === Object ? (
      // @ts-expect-error ignore
      new constructor()
    ) : constructor.name in window && /\[native code\]/.test(constructor.toString()) ? (
      // @ts-expect-error ignore
      new constructor(obj)
    ) : obj : /* @__PURE__ */ Object.create(null);
    if (target === obj) {
      return target;
    }
    map.set(obj, target);
    if (obj instanceof Map) {
      obj.forEach((value, key) => {
        target.set(copyKeyDeep ? get.copy(key, copyKeyDeep, map) : key, get.copy(value, copyKeyDeep, map));
      });
    } else if (obj instanceof Set) {
      obj.forEach((value) => {
        target.add(get.copy(value, copyKeyDeep, map));
      });
    }
    const descriptors = Object.getOwnPropertyDescriptors(obj);
    if (descriptors) {
      for (const [key, descriptor] of Object.entries(descriptors)) {
        const { enumerable, configurable } = descriptor;
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
          const result = { enumerable, configurable };
          if (Object.prototype.hasOwnProperty.call(descriptor, "value")) {
            result.value = get.copy(descriptor.value, copyKeyDeep, map);
            result.writable = descriptor.writable;
          } else {
            const { get: get2, set } = descriptor;
            result.get = get2;
            result.set = set;
          }
          Reflect.defineProperty(target, key, result);
        }
      }
    }
    const symbols = Object.getOwnPropertySymbols(obj);
    symbols.forEach((symbol) => {
      target[symbol] = get.copy(obj[symbol], copyKeyDeep, map);
    });
    return target;
  }
  plainTextMap = /* @__PURE__ */ new Map();
  /**
   * 用于将HTML代码转换为纯文本。
   * @param { string } htmlContent
   * @returns { string }
   */
  plainText(htmlContent) {
    if (htmlContent.includes("<") || htmlContent.includes(">")) {
      if (this.plainTextMap.has(htmlContent)) {
        return this.plainTextMap.get(htmlContent);
      }
      const parser = new DOMParser(), doc = parser.parseFromString(htmlContent || "", "text/html");
      doc.querySelectorAll("noname-poptip").forEach((poptip) => {
        Object.setPrototypeOf(poptip, HTMLPoptipElement.prototype);
        poptip.createdCallback();
      });
      const text = doc.body.textContent || doc.body.innerText;
      this.plainTextMap.set(htmlContent, text);
      return text;
    }
    return htmlContent;
  }
  inpilefull(type) {
    var list = [];
    for (var i in lib.cardPile) {
      for (var j = 0; j < lib.cardPile[i].length; j++) {
        var info = lib.cardPile[i][j];
        if (lib.inpile.includes(info[2]) && get.type(info[2]) == type) {
          list.push({
            name: info[2],
            suit: info[0],
            number: info[1],
            nature: info[3]
          });
        }
      }
    }
    return list;
  }
  inpile(type, filter) {
    var list = [];
    if (filter == "trick") {
      for (var i = 0; i < lib.inpile.length; i++) {
        if (get.type(lib.inpile[i], "trick") == type) {
          list.push(lib.inpile[i]);
        }
      }
    } else {
      for (var i = 0; i < lib.inpile.length; i++) {
        if (typeof type == "function") {
          if (type(lib.inpile[i])) {
            list.push(lib.inpile[i]);
          }
        } else {
          if (typeof filter == "function" && !filter(lib.inpile[i])) {
            continue;
          }
          if (type.startsWith("equip") && type.length == 6) {
            if (get.subtype(lib.inpile[i]) == type) {
              list.push(lib.inpile[i]);
            }
          } else {
            if (get.type(lib.inpile[i]) == type) {
              list.push(lib.inpile[i]);
            }
          }
        }
      }
    }
    return list;
  }
  inpile2(type) {
    return get.inpile(type, "trick");
  }
  typeCard(type, filter) {
    var list = [];
    for (var i in lib.card) {
      if (lib.card[i].mode && lib.card[i].mode.includes(get.mode()) == false) {
        continue;
      }
      if (lib.card[i].destroy) {
        continue;
      }
      if (typeof filter == "function" && !filter(i)) {
        continue;
      }
      if (lib.config.bannedcards.includes(i)) {
        continue;
      }
      if (!lib.translate[i + "_info"]) {
        continue;
      }
      if (type.startsWith("equip") && type.length == 6 || type.startsWith("hslingjian") && type.length == 11 || type.startsWith("spell_")) {
        if (get.subtype(i) == type) {
          list.push(i);
        }
      } else {
        if (get.type(i) == type) {
          list.push(i);
        }
      }
    }
    return list;
  }
  libCard(filter) {
    var list = [];
    for (var i in lib.card) {
      if (lib.card[i].mode && lib.card[i].mode.includes(get.mode()) == false) {
        continue;
      }
      if (lib.card[i].destroy) {
        continue;
      }
      if (lib.config.bannedcards.includes(i)) {
        continue;
      }
      if (!lib.translate[i + "_info"]) {
        continue;
      }
      if (filter(lib.card[i], i)) {
        list.push(i);
      }
    }
    return list;
  }
  ip() {
    if (!require) {
      return "";
    }
    var interfaces = require("os").networkInterfaces();
    for (var devName in interfaces) {
      if (devName.includes("VMware")) {
        continue;
      }
      var iface = interfaces[devName];
      for (var i = 0; i < iface.length; i++) {
        var alias = iface[i];
        if (alias.family === "IPv4" && alias.address !== "127.0.0.1" && !alias.internal) {
          return alias.address;
        }
      }
    }
  }
  modetrans(config, server) {
    if (config.mode == "doudizhu") {
      switch (config.doudizhu_mode) {
        case "kaihei":
          return "开黑斗地主";
        case "huanle":
          return "欢乐斗地主";
        case "binglin":
          return "兵临城下";
        case "online":
          return "智斗三国";
        default:
          return "休闲" + (config.double_character ? "双将" : "") + "斗地主";
      }
    }
    if (config.mode == "versus") {
      switch (config.versus_mode) {
        case "1v1":
          return "单人对决";
        case "2v2":
          return "欢乐成双";
        case "3v3":
          return "血战到底";
        case "4v4":
          return "四人对决";
        case "guandu":
          return "官渡之战";
      }
    }
    if (config.mode == "single") {
      switch (config.single_mode) {
        case "normal":
          return "新１ｖ１";
        case "changban":
          return "血战长坂坡";
        case "dianjiang":
          return "点将单挑";
        case "wuxianhuoli":
          return "无限火力";
      }
    }
    if (config.mode == "identity") {
      switch (config.identity_mode) {
        case "purple":
          return "三对三对二";
        case "zhong":
          return (config.double_character ? "双将" : "") + "忠胆英杰";
        case "stratagem":
          return get.cnNumber(parseInt(config.number)) + "人" + (config.double_character ? "双将" : "") + "谋攻";
        default:
          return `${get.cnNumber(parseInt(config.number))}人${config.double_nei ? "双内" : ""}${config.enable_commoner ? "带民" : ""}${config.double_character ? "双将" : ""}身份`;
      }
    }
    if (config.mode == "guozhan") {
      if (config.separatism) {
        return "群雄割据";
      }
      if (config.guozhan_mode != "normal") {
        switch (config.guozhan_mode) {
          case "yingbian":
            return "应变国战";
          case "old":
            return "怀旧国战";
        }
      }
    }
    if (server) {
      return get.translation(get.plainText(config.mode)) + "模式";
    } else {
      return get.cnNumber(parseInt(config.number)) + "人" + get.translation(get.plainText(config.mode));
    }
  }
  /**
   * 获取联机可用武将列表
   * @param { (name: string) => boolean } [func] 自定义筛选方法，符合条件的排除
   * @returns { string[] }
   */
  charactersOL(func) {
    let list = [];
    let libCharacter = {};
    for (let i = 0; i < lib.configOL.characterPack.length; i++) {
      const pack = lib.characterPack[lib.configOL.characterPack[i]];
      for (let j in pack) {
        if (typeof func == "function" && func(j)) {
          continue;
        }
        if (lib.connectBanned.includes(j)) {
          continue;
        }
        if (lib.character[j]) {
          libCharacter[j] = pack[j];
        }
      }
    }
    for (let i in libCharacter) {
      if (lib.filter.characterDisabled(i, libCharacter)) {
        continue;
      }
      list.push(i);
    }
    return list;
  }
  trimip(str) {
    var len = str.length - 5;
    if (str.lastIndexOf(":8080") == len) {
      str = str.slice(0, len);
    }
    return str;
  }
  mode() {
    return lib[_status.connectMode ? "configOL" : "config"].mode;
  }
  idDialog(id) {
    return ui.dialogs.find((dialog) => dialog.videoId == id) || null;
  }
  arenaState() {
    var state = {
      number: ui.arena.dataset.number,
      players: {},
      mode: _status.mode,
      dying: _status.dying,
      servermode: window.isNonameServer,
      roomId: game.roomId,
      over: _status.over,
      inpile: lib.inpile,
      inpile_nature: lib.inpile_nature
    };
    for (const [key, value] of lib.commonArea) {
      state[value.areaStatusName] = _status[value.areaStatusName];
    }
    for (var i in lib.playerOL) {
      state.players[i] = lib.playerOL[i].getState();
    }
    return state;
  }
  skillState(player) {
    var skills = {
      global: lib.skill.global
    };
    var skillinfo = {};
    for (var i in lib.playerOL) {
      skills[i] = {
        skills: lib.playerOL[i].skills,
        hiddenSkills: lib.playerOL[i].hiddenSkills,
        invisibleSkills: lib.playerOL[i].invisibleSkills,
        additionalSkills: lib.playerOL[i].additionalSkills,
        disabledSkills: lib.playerOL[i].disabledSkills,
        tempSkills: lib.playerOL[i].tempSkills,
        storage: lib.playerOL[i].storage
      };
    }
    skills.skillinfo = skillinfo;
    if (player) {
      skills.stat = player.getStat();
    }
    return skills;
  }
  id() {
    return Math.floor(1e6 + 9e6 * Math.random()).toString() + (10 + lib.status.globalId++);
  }
  zhu(player, skill, group) {
    if (typeof player == "string") {
      skill = player;
      player = null;
    }
    var mode = get.mode();
    if (mode == "identity") {
      if (_status.mode == "purple") {
        if (!player) {
          return null;
        }
        var zhu = game[player.identity.slice(0, 1) + "Zhu"];
        if (!zhu) {
          return null;
        }
        if (skill && !zhu.hasSkill(skill)) {
          return null;
        }
        return zhu;
      }
      if (!game.zhu) {
        return null;
      }
      if (skill && !game.zhu.hasSkill(skill)) {
        return null;
      }
      if (game.zhu.isZhu) {
        return game.zhu;
      }
    } else if (mode == "versus" && (_status.mode == "four" || _status.mode == "guandu")) {
      for (var i = 0; i < game.players.length; i++) {
        if (game.players[i].isZhu) {
          if (skill && !game.players[i].hasSkill(skill)) {
            continue;
          }
          if (!player) {
            return game.players[i];
          }
          if (player.side == game.players[i].side) {
            return game.players[i];
          }
        }
      }
    } else if (mode == "guozhan") {
      for (var i = 0; i < game.players.length; i++) {
        if (get.is.jun(game.players[i]) && !game.players[i].isUnseen()) {
          if (skill && !game.players[i].hasSkill(skill)) {
            continue;
          }
          if (!player) {
            return game.players[i];
          }
          if (player.identity == game.players[i].identity) {
            return game.players[i];
          } else if (group && group == game.players[i].identity) {
            return game.players[i];
          }
        }
      }
    }
    return null;
  }
  config(item, mode) {
    mode = mode || lib.config.mode;
    if (!lib.config.mode_config[mode]) {
      return;
    }
    return lib.config.mode_config[mode][item];
  }
  coinCoeff(list) {
    var num = 0;
    for (var i = 0; i < list.length; i++) {
      var rank = get.rank(list[i]);
      switch (rank) {
        case "sp":
          return 0.1;
        case "s":
          num += 0.4;
          break;
        case "ap":
          num += 0.6;
          break;
        case "a":
          num += 0.8;
          break;
        case "am":
          num += 0.95;
          break;
        case "bp":
          num += 1.05;
          break;
        case "b":
          num += 1.2;
          break;
        case "bm":
          num += 1.4;
          break;
        case "c":
          num += 1.6;
          break;
        case "d":
          num += 1.8;
          break;
      }
    }
    return num / list.length;
  }
  rank(name, num) {
    if (typeof name === "object" && name.name) {
      name = name.name;
    }
    num = num === true ? 9 : typeof num === "number" ? num : false;
    if (name === _status.lord) {
      return num ? Math.round(7 * (num - 1) / 8 + 1) : "ap";
    }
    const RANK_MAP = [
      { key: "s", factor: 8, ref: lib.rank.s },
      { key: "ap", factor: 7, ref: lib.rank.ap },
      { key: "a", factor: 6, ref: lib.rank.a },
      { key: "am", factor: 5, ref: lib.rank.am },
      { key: "bp", factor: 4, ref: lib.rank.bp },
      // 中位数等级
      { key: "b", factor: 3, ref: lib.rank.b },
      { key: "bm", factor: 2, ref: lib.rank.bm },
      { key: "c", factor: 1, ref: lib.rank.c },
      { key: "d", factor: 0, ref: lib.rank.d }
    ];
    for (const { key, factor, ref } of RANK_MAP) {
      if (ref.includes(name)) {
        return num ? Math.round(factor * (num - 1) / 8 + 1) : key;
      }
    }
    const charInfo = lib.character[name];
    if (charInfo?.isBoss || charInfo?.isBossAllowed || charInfo?.isHiddenBoss) {
      return num ? Math.round(9 * (num - 1) / 8 + 1) : "sp";
    }
    console.warn(`"${name}"未配置等级，已按众数"bp"处理`);
    return num ? Math.round(4 * (num - 1) / 8 + 1) : "bp";
  }
  skillRank(skill, type, grouped) {
    var info = lib.skill[skill];
    var player = _status.event.skillRankPlayer || _status.event.player;
    if (!info) {
      return 0;
    }
    if (info.ai) {
      if (info.ai.halfneg) {
        return 0;
      }
      if (player?.hasSkill && info?.ai?.combo) {
        let skills = info.ai.combo;
        if (!Array.isArray(skills)) {
          skills = [skills];
        }
        if (!skills.every((skill2) => player.hasSkill(skill2, null, null, false))) {
          return 0;
        }
      }
      if (info.ai.neg) {
        return -1;
      }
    }
    var num = 1;
    var threaten = 1;
    if (info.ai && info.ai.threaten) {
      if (typeof info.ai.threaten == "number") {
        threaten = info.ai.threaten;
      } else if (typeof info.ai.threaten == "function" && player) {
        threaten = info.ai.threaten(player, player);
      }
    }
    if (type && type.includes("in")) {
      if (info.enable == "phaseUse") {
        num += 0.5;
      }
      if (info.trigger && info.trigger.player) {
        var list = Array.isArray(info.trigger.player) ? info.trigger.player : [info.trigger.player];
        var add = false;
        for (var i of list) {
          if (i.startsWith("phase")) {
            num += 0.5;
            add = true;
          } else {
            for (var j of lib.phaseName) {
              if (i.indexOf[j] == 0) {
                num += 0.5;
                add = true;
                break;
              }
            }
          }
          if (add) {
            break;
          }
        }
      }
      if (info.trigger && (typeof info.trigger.player == "string" && info.trigger.player.startsWith("use") || info.trigger.source)) {
        num += 0.3;
      }
      if (num > 1 && threaten > 1) {
        num += Math.sqrt(threaten) - 1;
      }
    }
    if (type && type.includes("out")) {
      if (threaten < 1) {
        num *= 1 / Math.sqrt(threaten);
      }
      if (info.trigger) {
        if (info.trigger.global) {
          var list = Array.isArray(info.trigger.global) ? info.trigger.global : [info.trigger.global];
          num += Math.min(3, list.length) / 10;
          for (var i of list) {
            if (i.startsWith("lose") || i.startsWith("use")) {
              num += 0.3;
            }
            if (i.startsWith("cardsDiscard")) {
              num += 0.4;
            }
          }
        }
        if (info.trigger.target || typeof info.trigger.player == "string" && (info.trigger.player.startsWith("damage") || info.trigger.player.startsWith("lose"))) {
          num += 0.1;
        }
      }
      if (info.ai) {
        if (info.ai.maixie || info.ai.maixie_hp || info.ai.maixie_defend) {
          num += 0.5;
        }
        if (info.ai.nolose || info.ai.noh || info.ai.noe || info.ai.nodiscard) {
          num += 0.3;
        }
      }
    }
    if (!grouped) {
      var groups = game.expandSkills([skill]);
      groups.remove(skill);
      var ggt = [];
      for (var i = 0; i < groups.length; i++) {
        var gi = get.skillRank(groups[i], type, true);
        if (gi < 0) {
          num -= 0.5;
        } else if (gi > 1) {
          ggt.push(gi);
        }
      }
      if (ggt.length) {
        num += Math.max.apply(this, ggt) - 1 + ggt.length / 20;
      }
    }
    return num;
  }
  targetsInfo(targets) {
    var info = [];
    for (var i = 0; i < targets.length; i++) {
      info.push(targets[i].dataset.position);
    }
    return info;
  }
  infoTargets(infos) {
    return Array.from(infos || []).map((info) => game.playerMap[info]);
  }
  cardInfo(card) {
    return [card.suit, card.number, card.name, card.nature, card.cardid];
  }
  cardsInfo(cards = []) {
    return Array.from(cards).map(get.cardInfo);
  }
  infoCard(info) {
    if (!lib.cardOL) {
      lib.cardOL = {};
    }
    let card;
    try {
      const id = info[4];
      if (!id) {
        card = ui.create.card();
        if (info && info[2]) {
          card.init(info);
        }
      } else if (lib.cardOL[id]) {
        if (lib.cardOL[id].name != info[2]) {
          if (info && info[2]) {
            lib.cardOL[id].init(info);
          }
        }
        card = lib.cardOL[id];
      } else {
        card = ui.create.card();
        card.cardid = id;
        if (info && info[2]) {
          card.init(info);
        }
        lib.cardOL[id] = card;
      }
    } catch (e) {
      console.log(e);
    }
    return card || info;
  }
  infoCards(infos) {
    return Array.from(infos || []).map(get.infoCard);
  }
  vcardInfo(card) {
    return Object.entries(card).reduce((stringifying, entry) => {
      const key = entry[0];
      if (entry[1] !== void 0) {
        stringifying[key] = JSON.stringify(get.stringifiedResult(entry[1]));
      }
      return stringifying;
    }, {});
  }
  vcardsInfo(cards = []) {
    return Array.from(cards).map(get.vcardInfo);
  }
  infoVCard(card) {
    if (!lib.vcardOL) {
      lib.vcardOL = {};
    }
    const datas = Object.entries(card).reduce((vcard, entry) => {
      const key = entry[0];
      if (key === "cards") {
        vcard[key] = get.infoCards(entry[1]);
      } else if (entry[1] !== void 0) {
        vcard[key] = JSON.parse(entry[1]);
      }
      return vcard;
    }, {});
    const vid = datas.vcardID;
    if (!vid || !lib.vcardOL) {
      return new lib.element.VCard(datas);
    }
    if (vid in lib.vcardOL) {
      const vcard = lib.vcardOL[vid];
      Object.keys(vcard).forEach((entry) => {
        delete vcard[entry];
      });
      Object.keys(datas).forEach((key) => {
        const value = datas[key];
        if (Array.isArray(value)) {
          vcard[key] = value.slice();
        }
        vcard[key] = value;
      });
      return vcard;
    } else {
      const card2 = new lib.element.VCard(datas);
      lib.vcardOL[vid] = card2;
      return card2;
    }
  }
  infoVCards(infos) {
    return Array.from(infos || []).map(get.infoVCard);
  }
  cardInfoOL(card) {
    return "_noname_card:" + JSON.stringify([card.cardid, card.suit, card.number, card.name, card.nature]);
  }
  infoCardOL(info) {
    if (!lib.cardOL) {
      return info;
    }
    var card;
    try {
      var info = JSON.parse(info.slice(13));
      var id = info.shift();
      if (!id) {
        card = ui.create.card();
        if (info && info[2]) {
          card.init(info);
        }
      } else if (lib.cardOL[id]) {
        if (lib.cardOL[id].name != info[2]) {
          if (info && info[2]) {
            lib.cardOL[id].init(info);
          }
        }
        card = lib.cardOL[id];
      } else if (game.online) {
        card = ui.create.card();
        card.cardid = id;
        if (info && info[2]) {
          card.init(info);
        }
        lib.cardOL[id] = card;
      }
    } catch (e) {
      console.log(e);
    }
    return card || info;
  }
  cardsInfoOL(cards) {
    return Array.from(cards || []).map(get.cardInfoOL);
  }
  infoCardsOL(infos) {
    return Array.from(infos || []).map(get.infoCardOL);
  }
  playerInfoOL(player) {
    return "_noname_player:" + player.playerid;
  }
  infoPlayerOL(info) {
    return lib.playerOL ? lib.playerOL[info.slice(15)] || info : info;
  }
  playersInfoOL(players) {
    return Array.from(players || []).map(get.playerInfoOL);
  }
  infoPlayersOL(infos) {
    return Array.from(infos || []).map(get.infoPlayerOL);
  }
  /** @type {RegExp} */
  #specialHeadPattern = /^(?:async\b)?\s*[\w$]+\s*=>/;
  /** @type {RegExp} */
  #functionHeadPattern = /^(?:async\b\s*)?(?:function\b\s*)?(?:\*\s*)?(?:[\w$]+\b\s*)?\(/;
  /** @type {RegExp} */
  #illegalFunctionHeadPattern = /^(?:async\b\s*)?\*\s*\(/;
  /** @type {RegExp} */
  #functionNeckPattern = /^\)\s*(?:=>\s*\{|=>|\{)/;
  /** @type {RegExp} */
  #identifierPattern = /\b[\w$]+\b/;
  /** @type {RegExp} */
  #asyncHeadPattern = /^async[\s*(]/;
  /**
   * ```plain
   * 测试一段代码是否为函数参数列表
   * ```
   *
   * @param {string} paramstr
   * @returns { boolean }
   */
  isFunctionParam(paramstr) {
    if (paramstr.length == 0) {
      return true;
    }
    const canCreateFunction = security.isSandboxRequired() && security.importSandbox().Marshal.canCreateFunction;
    if (canCreateFunction) {
      return canCreateFunction(paramstr, "");
    }
    try {
      new Function(paramstr, "");
      return true;
    } catch (e) {
      return false;
    }
  }
  /**
   * ```plain
   * 测试一段代码是否为函数体
   * ```
   *
   * @typedef {"async"|"generator"|"agenerator"|"any"|null} FunctionType
   *
   * @param {string} code
   * @param {FunctionType} type
   * @returns {boolean}
   */
  isFunctionBody(code, type = (
    /* (function(){return null})() */
    null
  )) {
    const canCreateFunction = security.isSandboxRequired() && security.importSandbox().Marshal.canCreateFunction;
    if (canCreateFunction) {
      return canCreateFunction("", code, type);
    }
    if (type == "any") {
      return ["async", "generator", "agenerator", null].some((t) => get.isFunctionBody(code, t));
    }
    try {
      switch (type) {
        default:
          new Function(code);
          break;
        case "generator":
          new GeneratorFunction(code);
          break;
        case "async":
          new AsyncFunction(code);
          break;
        case "agenerator":
          new AsyncGeneratorFunction(code);
          break;
      }
    } catch (e) {
      return false;
    }
    return true;
  }
  /**
   * ```plain
   * 清洗函数体代码
   * ```
   *
   * @param {string} str
   * @param {boolean} log
   * @returns {string}
   */
  pureFunctionStr(str, log = false) {
    const emptyFunction = "function () {}";
    str = str.trim();
    const specialMatch = get.#specialHeadPattern.exec(str);
    if (specialMatch) {
      let body = str.slice(specialMatch[0].length).trim();
      if (body.startsWith("{") && body.endsWith("}")) {
        body = body.slice(1, -1);
      } else {
        body = `return ${body}`;
      }
      if (!get.isFunctionBody(body, "any")) {
        if (log) {
          console.warn("发现无法识别的远程代码:", str);
        }
        return emptyFunction;
      }
      return `${specialMatch[0]}{${body}}`;
    }
    const functionHead = get.#functionHeadPattern.exec(str);
    if (!functionHead) {
      if (log) {
        console.warn("发现无法识别的远程代码:", str);
      }
      return emptyFunction;
    }
    if (get.#illegalFunctionHeadPattern.test(functionHead[0])) {
      if (log) {
        console.warn("发现无法识别的远程代码:", str);
      }
      return emptyFunction;
    }
    const headLen = functionHead[0].length;
    let start = headLen;
    let foundClose;
    let verifiedParams = null;
    while ((foundClose = str.indexOf(")", start)) >= 0) {
      const tempParams = str.slice(headLen, foundClose);
      if (get.isFunctionParam(tempParams)) {
        verifiedParams = tempParams;
        break;
      }
      start = foundClose + 1;
    }
    if (verifiedParams == null) {
      if (log) {
        console.warn("发现无法识别的远程代码:", str);
      }
      return emptyFunction;
    }
    const neckStart = str.slice(foundClose);
    const neckMatch = get.#functionNeckPattern.exec(neckStart);
    if (!neckMatch) {
      if (log) {
        console.warn("发现无法识别的远程代码:", str);
      }
      return emptyFunction;
    }
    if (neckMatch[0].includes("=>")) {
      let funcHead = functionHead[0];
      let idMatch;
      while (idMatch = get.#identifierPattern.exec(funcHead)) {
        if (idMatch[0] != "async") {
          if (log) {
            console.warn("发现无法识别的远程代码:", str);
          }
          return emptyFunction;
        }
        funcHead = funcHead.slice(idMatch.index + idMatch[0].length);
      }
    } else {
      let funcHead = functionHead[0];
      let idMatch;
      while (idMatch = get.#identifierPattern.exec(funcHead)) {
        if (idMatch[0] != "async") {
          break;
        }
        funcHead = funcHead.slice(idMatch.index + idMatch[0].length);
      }
      if (!idMatch) {
        if (log) {
          console.warn("发现无法识别的远程代码:", str);
        }
        return emptyFunction;
      }
    }
    const isBlock = neckMatch[0].endsWith("{");
    let funcBody;
    if (isBlock) {
      if (!str.endsWith("}")) {
        if (log) {
          console.warn("发现无法识别的远程代码:", str);
        }
        return emptyFunction;
      }
      funcBody = "{" + str.slice(foundClose + neckMatch[0].length);
    } else {
      funcBody = `{ return ${str.slice(foundClose + neckMatch[0].length)}; }`;
    }
    let funcType = 0;
    if (functionHead[0].includes("*")) {
      funcType |= 1;
    }
    if (get.#asyncHeadPattern.test(functionHead[0])) {
      funcType |= 2;
    }
    const checkType = [null, "generator", "async", "agenerator"][funcType];
    if (!get.isFunctionBody(funcBody, checkType)) {
      if (log) {
        console.warn("发现无法识别的远程代码:", str);
      }
      return emptyFunction;
    }
    let finalStr = ` (${verifiedParams}) ${funcBody}`;
    if (funcType & 1) {
      finalStr = "*" + finalStr;
    }
    finalStr = "function" + finalStr;
    if (funcType & 2) {
      finalStr = "async " + finalStr;
    }
    return finalStr;
  }
  funcInfoOL(func) {
    if (typeof func == "function") {
      if (func._filter_args) {
        return "_noname_func:" + JSON.stringify(get.stringifiedResult(func._filter_args, 3));
      }
      const decompileFunction = security.isSandboxRequired() ? security.importSandbox().Marshal.decompileFunction : Function.prototype.call.bind(Function.prototype.toString);
      const str = decompileFunction(func);
      if (/\{\s*\[native code\]\s*\}/.test(str)) {
        return "_noname_func:function () {}";
      }
      return "_noname_func:" + get.pureFunctionStr(str);
    }
    return "";
  }
  infoFuncOL(info) {
    let func;
    if ("sandbox" in window) {
      console.log("[infoFuncOL] info:", info);
    }
    const str = get.pureFunctionStr(info.slice(13), true);
    if ("sandbox" in window) {
      console.log("[infoFuncOL] pured:", str);
    }
    try {
      if (/\{\s*\[native code\]\s*\}/.test(str)) {
        return function() {
        };
      }
      if (security.isSandboxRequired()) {
        const loadStr = `return (${str});`;
        const box = security.currentSandbox();
        if (!box) {
          throw new ReferenceError("没有找到当前沙盒");
        }
        func = box.exec(loadStr);
        ErrorManager.setCodeSnippet(func, new CodeSnippet(str, 5));
      } else {
        func = security.exec(`return (${str});`);
        ErrorManager.setCodeSnippet(func, new CodeSnippet(str, 3));
      }
    } catch (e) {
      console.error(`${e} in 
${str}`);
      return function() {
      };
    }
    if (Array.isArray(func)) {
      func = get.filter.apply(this, get.parsedResult(func));
    }
    return func;
  }
  eventInfoOL(item, level, noMore) {
    return get.itemtype(item) == "event" ? `_noname_event:${JSON.stringify(
      Object.entries(item).reduce((stringifying, entry) => {
        const key = entry[0];
        if (key == "_trigger") {
          if (noMore !== false) {
            stringifying[key] = get.eventInfoOL(entry[1], null, false);
          }
        } else if (!lib.element.GameEvent.prototype[key] && key != "content" && get.itemtype(entry[1]) != "event") {
          stringifying[key] = get.stringifiedResult(entry[1], null, false);
        }
        return stringifying;
      }, {})
    )}` : "";
  }
  /**
   * @param {string} item
   */
  infoEventOL(item) {
    const evt = new lib.element.GameEvent();
    try {
      Object.entries(JSON.parse(item.slice(14))).forEach((entry) => {
        const key = entry[0];
        if (typeof evt[key] != "function") {
          evt[key] = get.parsedResult(entry[1]);
        }
      });
    } catch (error) {
      console.log(error);
    }
    return evt || item;
  }
  vcardInfoOL(item) {
    return "_noname_vcard:" + JSON.stringify(
      Object.entries(item).reduce((stringifying, entry) => {
        const key = entry[0];
        stringifying[key] = get.stringifiedResult(entry[1]);
        return stringifying;
      }, {})
    );
  }
  vcardsInfoOL(cards) {
    return Array.from(cards || []).map(get.vcardInfoOL);
  }
  infoVCardOL(item) {
    const rawCard = JSON.parse(item.slice(14));
    const datas = Object.entries(rawCard).reduce((vcard, entry) => {
      const key = entry[0];
      vcard[key] = get.parsedResult(entry[1]);
      return vcard;
    }, {});
    const vid = datas.vcardID;
    if (!vid || !lib.vcardOL) {
      return new lib.element.VCard(datas);
    }
    if (vid in lib.vcardOL) {
      const vcard = lib.vcardOL[vid];
      Object.keys(vcard).forEach((entry) => {
        delete vcard[entry];
      });
      Object.keys(datas).forEach((key) => {
        const value = datas[key];
        if (Array.isArray(value)) {
          vcard[key] = value.slice();
        }
        vcard[key] = value;
      });
      return vcard;
    } else {
      const card = new lib.element.VCard(datas);
      lib.vcardOL[vid] = card;
      return card;
    }
  }
  infoVCardsOL(infos) {
    return Array.from(infos || []).map(get.infoVCardOL);
  }
  /**
   * @param {Map} map 要序列化的Map
   * @param {number} [level] 最大的序列化嵌套层级
   * @param {false | null} [nomore] 传递false取消内部事件的序列化
   */
  mapInfoOL(map, level, nomore) {
    const info = {};
    for (const [key, value] of map.entries()) {
      Array.prototype.push.call(info, [get.stringifiedResult(key, level, nomore), get.stringifiedResult(value, level, nomore)]);
    }
    info[TYPE_KEY] = "map";
    return info;
  }
  /**
   * @param {Set} set 要序列化的Set
   * @param {number} [level] 最大的序列化嵌套层级
   * @param {false | null} [nomore] 传递false取消内部事件的序列化
   */
  setInfoOL(set, level, nomore) {
    const info = {};
    for (const value of set) {
      Array.prototype.push.call(info, get.stringifiedResult(value, level, nomore));
    }
    info[TYPE_KEY] = "set";
    return info;
  }
  infoMapOL(item) {
    const map = /* @__PURE__ */ new Map();
    for (const index in item) {
      if (!isFinite(Number(index))) {
        break;
      }
      const pair = item[index];
      if (!Array.isArray(pair) || pair.length !== 2) {
        continue;
      }
      map.set(get.parsedResult(pair[0]), get.parsedResult(pair[1]));
    }
    return map;
  }
  infoSetOL(item) {
    const set = /* @__PURE__ */ new Set();
    for (const index in item) {
      if (!isFinite(Number(index))) {
        break;
      }
      set.add(get.parsedResult(item[index]));
    }
    return set;
  }
  stringifiedResult(item, level, nomore) {
    if (!item) {
      return item;
    }
    if (typeof item == "function") {
      return get.funcInfoOL(item);
    } else if (typeof item == "object") {
      switch (get.itemtype(item)) {
        case "card":
          return get.cardInfoOL(item);
        case "cards":
          return get.cardsInfoOL(item);
        case "vcard":
          return get.vcardInfoOL(item);
        case "vcards":
          return get.vcardsInfoOL(item);
        case "player":
          return get.playerInfoOL(item);
        case "players":
          return get.playersInfoOL(item);
        case "event":
          if (nomore === false) {
            return "";
          }
          return get.eventInfoOL(item);
        default:
          if (typeof level != "number") {
            level = 8;
          }
          if (Array.isArray(item)) {
            if (level == 0) {
              return [];
            }
            const result = [];
            for (let i = 0; i < item.length; i++) {
              result.push(get.stringifiedResult(item[i], level - 1, nomore));
            }
            return result;
          } else {
            if (level == 0) {
              return {};
            }
            const type = Object.prototype.toString.call(item).slice(8, -1);
            switch (type) {
              case "Map":
                return get.mapInfoOL(item, level - 1, nomore);
              case "Set":
                return get.setInfoOL(item, level - 1, nomore);
              case "Object": {
                const result = {};
                for (const i in item) {
                  result[i] = get.stringifiedResult(item[i], level - 1, nomore);
                }
                return result;
              }
              default:
                return {};
            }
          }
      }
    } else if (item === Infinity) {
      return "_noname_infinity";
    } else {
      return item;
    }
  }
  parsedResult(item) {
    if (!item) {
      return item;
    }
    if (typeof item == "string") {
      if (item.startsWith("_noname_func:")) {
        return get.infoFuncOL(item);
      } else if (item.startsWith("_noname_card:")) {
        return get.infoCardOL(item);
      } else if (item.startsWith("_noname_vcard:")) {
        return get.infoVCardOL(item);
      } else if (item.startsWith("_noname_player:")) {
        return get.infoPlayerOL(item);
      } else if (item.startsWith("_noname_event:")) {
        return get.infoEventOL(item);
      } else if (item == "_noname_infinity") {
        return Infinity;
      } else {
        return item;
      }
    } else if (Array.isArray(item)) {
      const result = [];
      for (let i = 0; i < item.length; i++) {
        result.push(get.parsedResult(item[i]));
      }
      return result;
    } else if (typeof item == "object") {
      if (TYPE_KEY in item) {
        switch (item[TYPE_KEY]) {
          case "map":
            return get.infoMapOL(item);
          case "set":
            return get.infoSetOL(item);
        }
      }
      const result = {};
      for (const i in item) {
        result[i] = get.parsedResult(item[i]);
      }
      return result;
    } else {
      return item;
    }
  }
  verticalStr(str, sp) {
    if (typeof str != "string") {
      return "";
    }
    return Array.from(str).filter((value) => value != "`").join("");
  }
  numStr(num, method) {
    if (num == Infinity) {
      if (method == "card") {
        return get.selectableCards().length + ui.selected.cards.length;
      }
      if (method == "target") {
        return get.selectableTargets().length + ui.selected.targets.length;
      }
      return "∞";
    }
    return num.toString();
  }
  rawName(str, noab = false) {
    let str2 = lib.translate[str];
    if (noab !== true && lib.translate[str + "_ab"]) {
      str2 = lib.translate[str + "_ab"];
    }
    if (str2) {
      if (lib.translate[str + "_prefix"]) {
        let prefixList = lib.translate[str + "_prefix"].split("|");
        while (prefixList.length) {
          const prefix = prefixList.shift();
          if (str2.startsWith(prefix)) {
            str2 = str2.slice(prefix.length);
            continue;
          }
          break;
        }
      }
      return str2;
    }
    return "";
  }
  /**
   * 作用修改：只读前缀 不读_ab
   */
  rawName2(str) {
    return get.rawName(str, true);
  }
  slimNameHorizontal(str) {
    let slimName = lib.translate[`${str}_ab`] || lib.translate[str];
    if (slimName) {
      if (lib.translate[`${str}_prefix`]) {
        let prefixList = lib.translate[str + "_prefix"].split("|");
        let setPrefix = [];
        while (prefixList.length) {
          const prefix = prefixList.shift();
          if (slimName.startsWith(prefix)) {
            setPrefix.push(prefix);
            slimName = slimName.slice(prefix.length);
            continue;
          }
          break;
        }
        if (setPrefix.length) {
          return `${setPrefix.map((prefix) => get.prefixSpan(prefix, str), "").join("")}<span>${slimName}</span>`;
        }
      }
      return slimName;
    }
    return "";
  }
  /**
   * @param {string} prefix
   * @param {string} name
   * @returns {string}
   */
  prefixSpan(prefix, name) {
    const config = lib.config.buttoncharacter_prefix;
    if (config == "off") {
      return "";
    }
    if (config == "simple") {
      const span2 = document.createElement("span");
      span2.innerHTML = prefix;
      return span2.outerHTML;
    }
    const namePrefix = lib.namePrefix.get(prefix), exists = Boolean(namePrefix);
    if (exists && "getSpan" in namePrefix) {
      return namePrefix.getSpan(prefix, name);
    }
    const span = document.createElement("span");
    if (exists) {
      if ("color" in namePrefix) {
        span.style.color = namePrefix.color;
      }
      if ("nature" in namePrefix) {
        span.dataset.nature = namePrefix.nature;
      }
      if ("showName" in namePrefix) {
        prefix = namePrefix.showName;
      }
    } else {
      span.style.color = "#ffffff";
    }
    span.innerHTML = prefix;
    return span.outerHTML;
  }
  slimName(str) {
    return get.verticalStr(get.slimNameHorizontal(str), true);
  }
  time() {
    if (lib.status.dateDelaying) {
      return lib.getUTC(lib.status.dateDelaying) - lib.getUTC(lib.status.date) - lib.status.dateDelayed;
    } else {
      return lib.getUTC(/* @__PURE__ */ new Date()) - lib.getUTC(lib.status.date) - lib.status.dateDelayed;
    }
  }
  utc() {
    return (/* @__PURE__ */ new Date()).getTime();
  }
  evtDistance(e1, e2) {
    var dx = (e1.clientX - e2.clientX) / game.documentZoom;
    var dy = (e1.clientY - e2.clientY) / game.documentZoom;
    return Math.sqrt(dx * dx + dy * dy);
  }
  xyDistance(from, to) {
    return Math.sqrt((from[0] - to[0]) * (from[0] - to[0]) + (from[1] - to[1]) * (from[1] - to[1]));
  }
  /**
   * @overload
   * @param { any } obj
   * @returns { 'position' | 'natures' | 'nature' | 'players' | 'cards' | 'select' | 'divposition' | 'button' | 'card' | 'vcard' | 'player' | 'dialog' | 'event' | void }
   *
   * @overload
   * @param { string } obj
   * @returns { 'position' | 'natures' | 'nature' }
   *
   * @overload
   * @param { Player[] } obj
   * @returns { 'players' }
   *
   * @overload
   * @param { Card[] } obj
   * @returns { 'cards' }
   *
   * @overload
   * @param { [number, number] } obj
   * @returns { 'select' }
   *
   * @overload
   * @param { [number, number, number, number] } obj
   * @returns { 'divposition' }
   *
   * @overload
   * @param { Button } obj
   * @returns { 'button' }
   *
   * @overload
   * @param { Card } obj
   * @returns { 'card' }
   *
   * @overload
   * @param { VCard } obj
   * @returns { 'vcard' }
   *
   * @overload
   * @param { Player } obj
   * @returns { 'player' }
   *
   * @overload
   * @param { Dialog } obj
   * @returns { 'dialog' }
   *
   * @overload
   * @param { GameEvent } obj
   * @returns { 'event' }
   */
  itemtype(obj) {
    if (typeof obj == "string") {
      if (obj.length <= 5) {
        let bool = true;
        for (let i = 0; i < obj.length; i++) {
          if (/h|e|j|s|x/.test(obj[i]) == false) {
            bool = false;
            break;
          }
        }
        if (bool) {
          return "position";
        }
      }
      if (obj.includes(lib.natureSeparator) && obj.split(lib.natureSeparator).every((n) => lib.nature.has(n))) {
        return "natures";
      }
      if (lib.nature.has(obj)) {
        return "nature";
      }
    }
    if (Array.isArray(obj) && obj.length > 0) {
      if (obj.every((p) => p instanceof lib.element.Player)) {
        return "players";
      }
      if (obj.every((p) => p instanceof lib.element.Card)) {
        return "cards";
      }
      if (obj.every((p) => p instanceof lib.element.VCard || get.is.object(p) && p.name && p.name in lib.card)) {
        return "vcards";
      }
      if (obj.length == 2) {
        if (typeof obj[0] == "number" && typeof obj[1] == "number") {
          if (obj[0] <= obj[1] || obj[1] <= -1) {
            return "select";
          }
        }
      }
      if (obj.length == 4) {
        if (obj.every((p) => typeof p == "number")) {
          return "divposition";
        }
      }
    }
    if (obj instanceof lib.element.Button || obj instanceof HTMLDivElement && obj.classList.contains("button")) {
      return "button";
    }
    if (obj instanceof lib.element.Card) {
      return "card";
    }
    if (obj instanceof lib.element.VCard || get.is.object(obj) && obj.name && obj.name in lib.card) {
      return "vcard";
    }
    if (obj instanceof lib.element.Player) {
      return "player";
    }
    if (obj instanceof lib.element.Dialog) {
      return "dialog";
    }
    if (obj instanceof lib.element.GameEvent) {
      return "event";
    }
    if (typeof obj !== "object" || obj === null) {
      return;
    }
    if (lib.experimental.symbol.itemType in obj) {
      return obj[lib.experimental.symbol.itemType];
    }
  }
  equipNum(card) {
    const subtypes = get.subtypes(card);
    if (subtypes.length) {
      return parseInt(subtypes[0].slice(5));
    }
    return 0;
  }
  /**
   * 返回对象的实际类型
   * @overload
   * @param { Array } obj
   * @returns { 'array' }
   *
   * @overload
   * @param { Object } obj
   * @returns { 'object' }
   *
   * @overload
   * @param { HTMLDivElement } obj
   * @returns { 'div' }
   *
   * @overload
   * @param { HTMLTableElement } obj
   * @returns { 'table' }
   *
   * @overload
   * @param { HTMLTableRowElement } obj
   * @returns { 'tr' }
   *
   * @overload
   * @param { HTMLTableCellElement } obj
   * @returns { 'td' }
   *
   * @overload
   * @param { HTMLBodyElement } obj
   * @returns { 'td' }
   *
   * @overload
   * @param { DocumentFragment } obj
   * @returns { 'fragment' }
   */
  objtype(obj) {
    if (Object.prototype.toString.call(obj) === "[object Array]") {
      return "array";
    }
    if (Object.prototype.toString.call(obj) === "[object Object]") {
      return "object";
    }
    if (Object.prototype.toString.call(obj) === "[object HTMLDivElement]") {
      return "div";
    }
    if (Object.prototype.toString.call(obj) === "[object HTMLTableElement]") {
      return "table";
    }
    if (Object.prototype.toString.call(obj) === "[object HTMLTableRowElement]") {
      return "tr";
    }
    if (Object.prototype.toString.call(obj) === "[object HTMLTableCellElement]") {
      return "td";
    }
    if (Object.prototype.toString.call(obj) === "[object HTMLBodyElement]") {
      return "td";
    }
    if (Object.prototype.toString.call(obj) === "[object DocumentFragment]") {
      return "fragment";
    }
  }
  /**
   * 返回牌的类型
   * @overload
   * @param { Card | VCard | string } obj
   * @param { 'trick' | null} [method]
   * @param { Player | false } [player]
   * @returns { string }
   */
  type(obj, method, player) {
    if (typeof obj == "string") {
      obj = { name: obj };
    }
    if (typeof obj != "object") {
      return;
    }
    var name = get.name(obj, player);
    if (!lib.card[name]) {
      if (!name?.startsWith("sha_")) {
        return;
      }
      if (name.slice(4).split("_").every((n) => lib.nature.has(n))) {
        return lib.card["sha"].type;
      }
    }
    if (method == "trick" && lib.card[name].type == "delay") {
      return "trick";
    }
    return lib.card[name].type;
  }
  type2(card, player) {
    return get.type(card, "trick", player);
  }
  /**
   * 返回牌的副类型
   * @param { string | Card | VCard | CardBaseUIData } obj
   * @param { false | Player } [player]
   * @returns { string | undefined }
   */
  subtype(obj, player) {
    if (typeof obj == "string") {
      obj = { name: obj };
    }
    if (typeof obj != "object") {
      return;
    }
    const name = get.name(obj, player);
    if (!lib.card[name]) {
      return;
    }
    let subtype = lib.card[name].subtype;
    return subtype;
  }
  equiptype(card, player) {
    var subtype = get.subtype(card, player);
    if (subtype.startsWith("equip")) {
      return parseInt(subtype[5]);
    }
    return 0;
  }
  /**
   * 返回牌的牌名
   * @param { Card | VCard | CardBaseUIData } card
   * @param { false | Player } [player]
   * @returns { string | undefined }
   */
  name(card, player) {
    if (get.itemtype(player) == "player" || player !== false && get.position(card) == "h") {
      var owner = player || get.owner(card);
      if (owner) {
        return game.checkMod(card, owner, card.name, "cardname", owner);
      }
    }
    return card.name;
  }
  /**
   * 返回牌的花色
   * @param {Card | VCard | Card[] | VCard[]} card
   * @param {false | Player} [player]
   * @returns {string | undefined }
   */
  suit(card, player) {
    if (typeof card !== "object") {
      return;
    }
    if (Array.isArray(card)) {
      if (card.length == 1) {
        return get.suit(card[0], player);
      }
      return "none";
    } else if (!("suit" in card) && Array.isArray(card.cards)) {
      return get.suit(card.cards, player);
    } else {
      if (player !== false) {
        const owner = player || get.owner(card);
        if (owner) {
          return game.checkMod(card, owner, game.checkMod(card, card.suit, "suit", owner), "cardsuit", owner);
        }
      }
      if (card.suit === "unsure" || lib.suits.includes(card.suit)) {
        return card.suit;
      }
      return "none";
    }
  }
  /**
   * 返回牌的颜色
   * @param {Card | VCard | Card[] | VCard[]} card
   * @param {false | Player} [player]
   * @returns {string | undefined }
   */
  color(card, player) {
    if (typeof card !== "object") {
      return;
    }
    if (Array.isArray(card)) {
      if (!card.length) {
        return "none";
      }
      const cards = card.slice(), color = get.color(cards.shift(), player);
      for (const anotherCard of cards) {
        if (get.color(anotherCard, player) != color) {
          return "none";
        }
      }
      return color;
    } else if (card.color === "unsure" || Object.keys(lib.color).includes(card.color)) {
      return card.color;
    } else if (Array.isArray(card.cards) && !lib.suit.includes(card.suit)) {
      return get.color(card.cards, player);
    } else {
      const suit = get.suit(card, player);
      for (const entry of Object.entries(lib.color)) {
        if (entry[1].includes(suit)) {
          return entry[0];
        }
      }
      return "none";
    }
  }
  /**
   * 返回牌的点数
   * @param {Card | VCard} card
   * @param {false | Player} [player]
   * @returns {number | undefined | "unsure" | null}
   */
  number(card, player) {
    if (typeof card !== "object") {
      return;
    }
    if (Array.isArray(card)) {
      if (card.length == 1) {
        return get.number(card[0], player);
      }
      return null;
    }
    var number = null;
    if ("number" in card) {
      number = card.number;
      if (number === "unsure") {
        return number;
      } else if (typeof number != "number") {
        number = null;
      }
    } else {
      if (card.cards && card.cards.length == 1) {
        number = get.number(card.cards[0], false);
      }
    }
    if (player !== false) {
      var owner = player || get.owner(card);
      if (owner) {
        return game.checkMod(card, owner, number, "cardnumber", owner);
      }
    }
    return number;
  }
  /**
   * 返回一张杀的属性。如有多种属性则用`lib.natureSeparator`分割开来。例：火雷【杀】的返回值为`fire|thunder`
   * @param {string | string[] | Card | VCard} card
   * @param {false | Player} [player]
   * @returns {string}
   */
  nature(card, player) {
    if (typeof card == "string") {
      return card.split(lib.natureSeparator).sort(lib.sort.nature).join(lib.natureSeparator);
    }
    if (Array.isArray(card)) {
      return card.sort(lib.sort.nature).join(lib.natureSeparator);
    }
    var nature = card.nature;
    if (get.itemtype(player) == "player" || player !== false && get.position(card) == "h") {
      var owner = get.owner(card);
      if (owner) {
        return game.checkMod(card, owner, nature, "cardnature", owner);
      }
    }
    return nature;
  }
  /**
   * 返回包含所有属性的数组
   * @param {string[] | string} card
   * @param {false | Player} [player]
   * @returns {string[]}
   */
  natureList(card, player) {
    if (!card) {
      return [];
    }
    if (get.itemtype(card) == "natures") {
      return card.split(lib.natureSeparator);
    }
    if (get.itemtype(card) == "nature") {
      return [card];
    }
    const natures = get.nature(card, player);
    if (typeof natures != "string") {
      return [];
    }
    return natures.split(lib.natureSeparator);
  }
  /**
   * 返回如何响应此牌的一个数组，其中包含字符串或者函数，具体用法可见player.canRespond
   * @param {string | Card | VCard | object } card（也支持一些标签，如trick，damage和all）
   * @param {false | Player} [player]
   * @returns {string[]}
   */
  canRespond(card, player) {
    let name;
    if (typeof card == "object") {
      name = get.name(card, player);
    } else {
      name = card;
    }
    if (typeof name != "string") {
      return [];
    }
    const filter = lib.respondMap[name];
    if (Array.isArray(filter)) {
      return filter;
    }
    if (typeof filter == "function") {
      return [filter];
    }
    return [];
  }
  /**
   * 获取一名角色的勾玉颜色（构思玩意）
   * @param {import("@/library/index.js").Player | { hp: number, maxHp: number}} player
   * @return {string}
   */
  hpColor(player) {
    let color;
    const { hp, maxHp } = player;
    if (hp > Math.round(maxHp / 2) || hp === maxHp) {
      color = "green";
    } else if (hp > Math.floor(maxHp / 3)) {
      color = "yellow";
    } else {
      color = "red";
    }
    return color;
  }
  /**
   * 返回牌堆顶的牌
   * @param { number } [num = 1] 默认为1
   * @param { boolean } [putBack] 是否放回牌堆顶
   * @returns { Card[] }
   */
  cards(num, putBack) {
    if (_status.waitingForCards) {
      ui.create.cards.apply(ui.create, _status.waitingForCards);
      delete _status.waitingForCards;
    }
    var list = [];
    if (typeof num != "number") {
      num = 1;
    }
    if (num <= 0) {
      return [];
    }
    while (num--) {
      if (ui.cardPile.hasChildNodes() == false) {
        game.washCard();
      }
      if (ui.cardPile.hasChildNodes() == false) {
        game.over("平局");
        return [];
      }
      var cardx = ui.cardPile.removeChild(ui.cardPile.firstChild);
      cardx.original = "c";
      list.push(cardx);
    }
    if (putBack) {
      for (let i = list.length - 1; i >= 0; i--) {
        ui.cardPile.insertBefore(list[i], ui.cardPile.firstChild);
      }
    }
    game.updateRoundNumber();
    return list;
  }
  judge(card) {
    const cardInfo = card.viewAs ? lib.card[card.viewAs] : get.info(card);
    return cardInfo && cardInfo.judge ? cardInfo.judge : () => 0;
  }
  judge2(card) {
    return card.viewAs ? lib.card[card.viewAs].judge2 : get.info(card).judge2;
  }
  distance(from, to, method) {
    if (from == to) {
      return 0;
    }
    if (!game.players.includes(from) && !game.dead.includes(from)) {
      return Infinity;
    }
    if (!game.players.includes(to) && !game.dead.includes(to)) {
      return Infinity;
    }
    let n = 1;
    if (game.chess) {
      let fxy = from.getXY(), txy = to.getXY();
      n = Math.abs(fxy[0] - txy[0]) + Math.abs(fxy[1] - txy[1]);
      if (method == "raw" || method == "pure" || method == "absolute") {
        return n;
      }
    } else if (to.isMin(true) || from.isMin(true)) {
      if (method == "raw" || method == "pure" || method == "absolute") {
        return n;
      }
    } else {
      let player = from, length = game.players.length;
      const totalPopulation = game.players.length + game.dead.length + 1;
      for (let iwhile = 0; iwhile < totalPopulation; iwhile++) {
        if (player.nextSeat != to) {
          player = player.nextSeat;
          if (player.isAlive() && !player.isOut() && !player.hasSkill("undist") && !player.isMin(true)) {
            n++;
          }
        } else {
          break;
        }
      }
      for (let i = 0; i < game.players.length; i++) {
        if (game.players[i].isOut() || game.players[i].hasSkill("undist") || game.players[i].isMin(true)) {
          length--;
        }
      }
      if (method == "absolute") {
        return n;
      }
      if (from.isDead()) {
        length++;
      }
      if (to.isDead()) {
        length++;
      }
      const left = from.hasSkillTag("left_hand"), right = from.hasSkillTag("right_hand");
      if (left === right) {
        n = Math.min(n, length - n);
      } else if (left == true) {
        n = length - n;
      }
      if (method == "raw" || method == "pure") {
        return n;
      }
    }
    n = game.checkMod(from, to, n, "globalFrom", from);
    n = game.checkMod(from, to, n, "globalTo", to);
    const equips1 = from.getVCards("e", function(card) {
      return !card.cards?.some((card2) => {
        return ui.selected.cards?.includes(card2);
      });
    }), equips2 = to.getVCards("e", function(card) {
      return !card.cards?.some((card2) => {
        return ui.selected.cards?.includes(card2);
      });
    });
    for (let i = 0; i < equips1.length; i++) {
      let info = get.info(equips1[i]).distance;
      if (!info) {
        continue;
      }
      if (info.globalFrom) {
        n += info.globalFrom;
      }
    }
    for (let i = 0; i < equips2.length; i++) {
      let info = get.info(equips2[i]).distance;
      if (!info) {
        continue;
      }
      if (info.globalTo) {
        n += info.globalTo;
      }
      if (info.attackTo) {
        m += info.attackTo;
      }
    }
    if (method == "attack") {
      let m2 = n;
      m2 = game.checkMod(from, to, m2, "attackFrom", from);
      m2 = game.checkMod(from, to, m2, "attackTo", to);
      return m2;
    } else if (method == "unchecked") {
      return n;
    }
    return Math.max(1, n);
  }
  /**
   * @overload
   * @param { string | Symbol } item
   * @returns { Skill }
   */
  /**
   * @overload
   * @param { Card | VCard | CardBaseUIData } item
   * @param { Player | false } [player]
   * @returns { CardInfo | void }
   */
  info(item, player) {
    if (typeof item == "string" || typeof item == "symbol") {
      const info = Reflect.get(lib.skill, item);
      if (!info) {
        const str = typeof item == "string" ? item : `[${item.toString()}]`;
        console.warn(`孩子，你的技能${str}是不是忘写了什么？！`);
        return {};
      }
      return info;
    }
    if (typeof item == "object") {
      var name = item.name;
      if (player !== false) {
        name = get.name(item, player);
      }
      return lib.card[name];
    }
  }
  /**
   * @param { number | Select | (()=>Select) } [select]
   * @returns { Select }
   */
  select(select) {
    if (typeof select == "function") {
      let result = get.select(select());
      if (typeof result == "number") {
        return [result, result];
      }
      return result;
    } else if (typeof select == "number") {
      return [select, select];
    } else if (select && get.itemtype(select) == "select") {
      return select;
    }
    return [1, 1];
  }
  card(original) {
    if (_status.event.skill) {
      const info = get.info(_status.event.skill);
      let card2 = info.viewAs;
      if (typeof card2 == "function") {
        card2 = card2(ui.selected.cards, _status.event.player);
      }
      if (card2) {
        if (!ui.selected.cards.length) {
          return get.autoViewAs(card2, card2.cards);
        }
        return get.autoViewAs(card2, ui.selected.cards);
      }
    }
    if (_status.event._get_card) {
      return _status.event._get_card;
    }
    var card = ui.selected.cards[0];
    if (original) {
      return card;
    }
    if (card) {
      card = get.autoViewAs(card, ui.selected.cards);
    }
    return card;
  }
  /**
   * @returns {GameEvent}
   */
  event() {
    return _status.event;
  }
  player() {
    return _status.event.player;
  }
  /**
   * 返回玩家的数组
   * @param {*} [sort]
   * @param { boolean } [dead] 包含死人
   * @param { boolean } [out] 包含移除游戏的人
   * @returns { Player[] }
   */
  players(sort, dead, out) {
    var players = game.players.slice(0);
    if (sort != false) {
      if (typeof sort == "function") {
        players.sort(sort);
      } else {
        players.sortBySeat(get.itemtype(sort) == "player" ? sort : _status.event.player);
      }
    }
    if (dead) {
      players = players.concat(game.dead);
    }
    if (!out) {
      players = players.filter((current) => !current.isOut());
    }
    return players;
  }
  /**
   * 返回指定角色所有的id，用于统一双将和单将的检查
   *
   * @author tangXins
   * @param {Player} player
   * @returns {string[]}
   */
  nameList(player) {
    let type;
    if (typeof player == "undefined" || (type = typeof player, type != "object") || (type = get.itemtype(player), type != "player")) {
      throw new Error(`函数接受了一个不是Player的东西: ${type}: ${player}`);
    }
    return ["name", "name1", "name2"].filter((prop) => player[prop]).map((prop) => player[prop]).toUniqued();
  }
  position(card, ordering) {
    if (get.itemtype(card) == "player") {
      return parseInt(card.dataset.position);
    }
    if (!card) {
      return null;
    }
    if (get.itemtype(card) == "vcard") {
      if (card.cards) {
        return get.position(card.cards[0], ordering);
      }
      return null;
    }
    if (card.timeout && card.destiny && card.destiny.classList) {
      if (card.destiny.classList.contains("equips")) {
        return "e";
      }
      if (card.destiny.classList.contains("judges")) {
        return "j";
      }
      if (card.destiny.classList.contains("expansions")) {
        return "x";
      }
      if (card.destiny.classList.contains("handcards")) {
        return card.classList.contains("glows") ? "s" : "h";
      }
      if (card.destiny.id == "cardPile") {
        return "c";
      }
      if (card.destiny.id == "discardPile") {
        return "d";
      }
      if (card.destiny.id == "special") {
        return "s";
      }
      if (card.destiny.id == "ordering") {
        return ordering ? "o" : "d";
      }
      return null;
    }
    if (!card.parentNode || !card.parentNode.classList) {
      return;
    }
    if (card.parentNode.classList.contains("equips")) {
      return "e";
    }
    if (card.parentNode.classList.contains("judges")) {
      return "j";
    }
    if (card.parentNode.classList.contains("expansions")) {
      return "x";
    }
    if (card.parentNode.classList.contains("handcards")) {
      return card.classList.contains("glows") ? "s" : "h";
    }
    if (card.parentNode.id == "cardPile") {
      return "c";
    }
    if (card.parentNode.id == "discardPile") {
      return "d";
    }
    if (card.parentNode.id == "special") {
      return "s";
    }
    if (card.parentNode.id == "ordering") {
      return ordering ? "o" : "d";
    }
    return null;
  }
  /**
   *
   * @param { string } str
   * @param { Player } [player]
   * @param { boolean } prefix 是否考虑重复技能前缀，默认为false
   * @returns { string }
   */
  skillTranslation(str, player, prefix = false) {
    let str2;
    if (get.itemtype(player) !== "player" || prefix === false) {
      return get.translation(str);
    }
    const name = lib.translate[str];
    if (!player?.getSkills("invisible", null, false).some((skill) => {
      if (!get.skillInfoTranslation(skill, player).length || lib.translate[skill] !== name) {
        return false;
      }
      return skill != str && get.sourceSkillFor(skill) != get.sourceSkillFor(str);
    })) {
      return get.translation(str);
    }
    const info = get.info(str);
    if (info?.duplicatePrefix !== void 0) {
      const prefix2 = info.duplicatePrefix;
      if (typeof prefix2 == "function") {
        return `${prefix2(player, str)}${name}`;
      }
      return `${prefix2}${name}`;
    }
    const map = lib.duplicatePrefix;
    for (let key in map) {
      if (str.startsWith(key) && lib.skill[str.slice(key.length)]) {
        return `${map[key]}${name}`;
      }
      let key2 = `${key}_`;
      if (str.startsWith(key2)) {
        return `${map[key]}${name}`;
      }
    }
    if (_status.skillOwner?.[str] !== void 0) {
      return `${get.translation(str)}（${get.translation(_status.skillOwner[str])}）`;
    }
    return get.translation(str);
  }
  skillInfoTranslation(name, player, noHTML = true) {
    let str = (() => {
      if (player && lib.dynamicTranslate[name]) {
        return lib.dynamicTranslate[name](player, name);
      }
      const str2 = lib.translate[name + "_info"];
      if (!str2) {
        return "";
      }
      return str2;
    })();
    if (typeof str === "string") {
      if (noHTML === true) {
        str = get.plainText(str);
      }
      return str;
    } else {
      console.warn(`孩子，你${name}的翻译传的是什么？！`);
      return "";
    }
  }
  /**
   * @returns {string}
   */
  translation(str, arg) {
    if (str && typeof str == "object" && (str.name || str._tempTranslate)) {
      if (str._tempTranslate) {
        return str._tempTranslate;
      }
      var str2;
      if (arg == "viewAs" && str.viewAs) {
        str2 = get.translation(str.viewAs);
      } else {
        str2 = get.translation(str.name);
      }
      if (str2 == "杀") {
        str2 = "";
        if (typeof str.nature == "string") {
          let natures = str.nature.split(lib.natureSeparator).sort(lib.sort.nature);
          for (let nature2 of natures) {
            str2 += lib.translate["nature_" + nature2] || lib.translate[nature2] || "";
          }
        }
        str2 += "杀";
      }
      if (get.itemtype(str) == "card" || str.isCard) {
        if (_status.cardtag && str.cardid) {
          var tagstr = "";
          for (var i in _status.cardtag) {
            if (_status.cardtag[i].includes(str.cardid)) {
              tagstr += lib.translate[i + "_tag"];
            }
          }
          if (tagstr) {
            str2 += "·" + tagstr;
          }
        }
        if (str.suit && str.number || str.isCard) {
          var cardnum = get.strNumber(get.number(str, false), true) || "";
          if (arg == "viewAs" && str.viewAs != str.name && str.viewAs) {
            str2 += "（" + get.translation(str) + "）";
          } else {
            str2 += "【" + get.translation(get.suit(str, false)) + cardnum + "】";
          }
        }
      }
      return str2;
    }
    if (Array.isArray(str)) {
      var str2 = get.translation(str[0], arg);
      for (var i = 1; i < str.length; i++) {
        str2 += "、" + get.translation(str[i], arg);
      }
      return str2;
    }
    if (get.itemtype(str) == "natures") {
      let natures = str.split(lib.natureSeparator).sort(lib.sort.nature);
      var str2 = "";
      for (var nature of natures) {
        str2 += lib.translate["nature_" + nature] || lib.translate[nature] || "";
      }
      return str2;
    }
    if (arg == "skill") {
      if (lib.translate[str + "_ab"]) {
        return lib.translate[str + "_ab"];
      }
      if (lib.translate[str]) {
        return lib.translate[str].slice(0, 2);
      }
      return str;
    } else if (arg == "info") {
      if (lib.translate[str + "_info"]) {
        return lib.translate[str + "_info"];
      }
      var str2 = str.slice(0, str.length - 1);
      if (lib.translate[str2 + "_info"]) {
        return lib.translate[str2 + "_info"];
      }
      if (str.lastIndexOf("_") > 0) {
        str2 = str.slice(0, str.lastIndexOf("_"));
        if (lib.translate[str2 + "_info"]) {
          return lib.translate[str2 + "_info"];
        }
      }
      str2 = str.slice(0, str.length - 2);
      if (lib.translate[str2 + "_info"]) {
        return lib.translate[str2 + "_info"];
      }
      if (lib.skill[str] && lib.skill[str].prompt) {
        return lib.skill[str].prompt;
      }
    }
    if (lib.translate[str]) {
      return lib.translate[str];
    }
    if (typeof str == "string") {
      if (lib.translate["nature_" + str]) {
        return lib.translate["nature_" + str];
      }
      return str;
    }
    if (typeof str == "number" || typeof str == "boolean") {
      return str.toString();
    }
    if (str && str.toString) {
      return str.toString();
    }
    return "";
  }
  menuZoom() {
    if (game.menuZoom === void 0 || game.menuZoom === null) {
      return game.documentZoom;
    }
    return game.menuZoom;
  }
  /**
   * 返回数字在扑克牌中的表示形式
   * @param { number } num
   * @param { boolean } [forced] 未获取点数字母对应元素时，若此参数不为false，则返回字符串格式
   * @returns { string }
   */
  strNumber(num, forced) {
    if (typeof num !== "number") {
      return;
    }
    let result = lib.numstrList.get(num);
    if (result === void 0 && forced !== false) {
      result = num.toString();
    }
    return result;
  }
  /**
   * 返回扑克牌中的表示形式对应的数字
   * @param { string } str
   * @param { boolean } [forced] 未获取字母点数对应元素时，若此参数不为false，则返回数字格式
   * @returns { number }
   */
  numString(str, forced) {
    if (typeof str !== "string") {
      return;
    }
    let result = lib.numstrList.entries().reduce((map, list) => {
      map[list[1]] = list[0];
      return map;
    }, {})[str];
    if (result === void 0 && forced !== false) {
      result = parseInt(str);
    }
    return result;
  }
  /**
   * 将阿拉伯数字转换为中文的表达形式
   * @param { number } num
   * @param { boolean } [ordinal]
   * @returns { string }
   */
  cnNumber(num, ordinal) {
    if (isNaN(num)) {
      return "";
    }
    let numStr = "" + num;
    if (numStr === "Infinity") {
      return "∞";
    }
    if (numStr === "-Infinity") {
      return "-∞";
    }
    if (!/^\d+$/.test(numStr)) {
      return num;
    }
    const chars = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
    const units = ["", "十", "百", "千"];
    if (numStr.length <= 2) {
      if (numStr.length === 1) {
        return !ordinal && num === 2 ? "两" : chars[num];
      }
      return `${numStr[0] === "1" ? "" : chars[numStr[0]]}十${numStr[1] === "0" ? "" : chars[numStr[1]]}`;
    }
    numStr = numStr.replace(/(?=(\d{4})+$)/g, ",").split(",").filter(Boolean);
    const handleZero = (str) => {
      let result2 = str.replace(/零{2,}/g, "零");
      if (result2.length > 1) {
        result2 = result2.replace(/零+$/g, "");
      }
      return result2;
    };
    const _transform = (str) => {
      if (str === "2" && !ordinal) {
        return "两";
      }
      let result2 = "";
      for (let i = 0; i < str.length; i++) {
        const part = str[str.length - 1 - i];
        let char = chars[+part];
        let unit = units[i];
        if (char === "零") {
          unit = "";
        } else if (char === "一" && i === 1 && str.length === 2) {
          char = "";
        } else if (char === "二" && i > 1 && !ordinal) {
          char = "两";
        }
        result2 = char + unit + result2;
      }
      result2 = handleZero(result2);
      return result2;
    };
    let result = "";
    let tempYi = "";
    for (let i = 0; i < numStr.length; i++) {
      const part = numStr[numStr.length - 1 - i];
      let char = _transform(part);
      let unit = "";
      if (i % 2) {
        [unit, tempYi] = ["万" + tempYi, ""];
        if (char === "零") {
          unit = "";
        }
      } else {
        unit = "亿".repeat(i / 2);
        if (char === "零") {
          [unit, tempYi] = ["", unit];
        }
      }
      result = char + unit + result;
    }
    result = handleZero(result);
    return result;
  }
  /**
   * 遍历子元素
   * @param {...HTMLElement} elements
   * @returns {Iterable<HTMLElement>} 迭代器
   */
  *iterableChildNodes(...elements) {
    for (const element of elements) {
      for (const child of element.children) {
        yield child;
      }
    }
  }
  /**
   * 返回可以选择的按钮
   * @param {((a: Button, b: Button) => number)} [sort] 排序函数
   * @returns { Button[] }
   */
  selectableButtons(sort) {
    if (!_status.event.player) {
      return [];
    }
    var buttons = _status.event.dialog.buttons;
    var selectable = [];
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].classList.contains("selectable") && buttons[i].classList.contains("selected") == false) {
        selectable.push(buttons[i]);
      }
    }
    if (sort) {
      selectable.sort(sort);
    }
    return selectable;
  }
  /**
   * 返回可以选择的牌
   * @param {((a: Card, b: Card) => number)} [sort] 排序函数
   * @returns { Card[] }
   */
  selectableCards(sort) {
    if (!_status.event.player) {
      return [];
    }
    var cards = _status.event.player.getCards("hes");
    var selectable = [];
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].classList.contains("selectable") && cards[i].classList.contains("selected") == false) {
        selectable.push(cards[i]);
      }
    }
    if (sort) {
      selectable.sort(sort);
    }
    return selectable;
  }
  /**
   * @returns { string[] } 技能名数组
   */
  skills() {
    var skills = [];
    if (ui.skills) {
      skills = skills.concat(ui.skills.skills);
    }
    if (ui.skills2) {
      skills = skills.concat(ui.skills2.skills);
    }
    if (ui.skills3) {
      skills = skills.concat(ui.skills3.skills);
    }
    return skills;
  }
  /**
   * 返回所有可获得的技能列表（遍历所有武将并排除禁将、Boss、隐藏等特殊武将，同时支持自定义筛选和combo技能前置校验）
   *
   * @param { ((info: object, skill: string, character: string) => boolean) } [func] - 自定义筛选函数，返回falsy则排除该技能
   * @param { Player } [player] - 当前玩家，用于校验combo技能的前置条件
   * @returns { string[] } 可获得的技能名数组
   */
  gainableSkills(func, player) {
    const list = [];
    for (const i in lib.character) {
      if (lib.filter.characterDisabled(i)) {
        continue;
      }
      if (lib.filter.characterDisabled2(i)) {
        continue;
      }
      const character = lib.character[i];
      if (character.isBoss) {
        continue;
      }
      if (character.isHiddenBoss) {
        continue;
      }
      if (character.isMinskin) {
        continue;
      }
      if (character.isUnseen) {
        continue;
      }
      for (const skill of character.skills) {
        const info = lib.skill[skill];
        if (lib.filter.skillDisabled(skill)) {
          continue;
        }
        if (func && !func(info, skill, i)) {
          continue;
        }
        if (player?.hasSkill && info?.ai?.combo) {
          let skills = info.ai.combo;
          if (!Array.isArray(skills)) {
            skills = [skills];
          }
          if (!skills.every((comboSkill) => player.hasSkill(comboSkill, null, null, false))) {
            continue;
          }
        }
        list.add(skill);
      }
    }
    return list;
  }
  /**
   * 返回指定武将的所有可获得技能（排除Boss、隐藏等特殊判定，同时支持自定义筛选）
   *
   * @param { string } name - 武将名
   * @param { ((info: object, skill: string, character: string) => boolean) } [func] - 自定义筛选函数，返回falsy则排除该技能
   * @returns { string[] } 该武将可获得的技能名数组；武将不存在时返回空数组
   */
  gainableSkillsName(name, func) {
    const list = [];
    if (!name || !lib.character[name]) {
      return list;
    }
    const character = lib.character[name];
    if (character.isBoss) {
      return list;
    }
    if (character.isHiddenBoss) {
      return list;
    }
    if (character.isMinskin) {
      return list;
    }
    if (character.isUnseen) {
      return list;
    }
    for (const skill of character.skills) {
      const info = lib.skill[skill];
      if (lib.filter.skillDisabled(skill)) {
        continue;
      }
      if (func && !func(info, skill, name)) {
        continue;
      }
      list.add(skill);
    }
    return list;
  }
  /**
   * 返回所有可获得技能的武将列表（排除禁将等不可选武将，同时支持自定义筛选和排除场上已有武将）
   *
   * @param { ((info: object, name: string) => boolean) | true } [func] - 自定义筛选函数（返回falsy则排除该武将），或传入`true`以额外排除场上（含已死亡）玩家的武将
   * @returns { string[] } 可获得的武将名数组
   */
  gainableCharacters(func) {
    const list = [];
    for (const i in lib.character) {
      const info = lib.character[i];
      if (!info) {
        continue;
      }
      if (typeof func === "function" && !func(info, i)) {
        continue;
      }
      if (lib.filter.characterDisabled(i)) {
        continue;
      }
      if (lib.filter.characterDisabled2(i)) {
        continue;
      }
      list.push(i);
    }
    if (func === true) {
      const players = game.players.concat(game.dead);
      for (const player of players) {
        list.remove(player.name);
        list.remove(player.name1);
        list.remove(player.name2);
      }
    }
    return list;
  }
  /**
   * 返回可以选择的目标
   * @param {((a: Player, b: Player) => number)} [sort] 排序函数
   * @returns { Player[] }
   */
  selectableTargets(sort) {
    var selectable = [];
    var players = game.players.slice(0);
    if (_status.event.deadTarget || _status.event.skill && get.info(_status.event.skill)?.deadTarget || get.card() && get.info(get.card())?.deadTarget) {
      players.addArray(game.dead);
    }
    for (var i = 0; i < players.length; i++) {
      if (players[i].classList.contains("selectable") && players[i].classList.contains("selected") == false) {
        selectable.push(players[i]);
      }
    }
    selectable.randomSort();
    if (sort) {
      selectable.sort(sort);
    }
    return selectable;
  }
  static #cardProperFunctions = /* @__PURE__ */ new Set(["name", "type", "subtype", "color", "suit", "number"]);
  /**
   * 将过滤函数或对象条件标准化为过滤函数。
   *
   * 传入对象条件时，会检查返回函数调用参数中第 `index` 个对象是否匹配该条件。
   * 若被检查对象是牌，`name`、`type`、`subtype`、`color`、`suit`、`number` 会通过对应的 get 方法取值。
   *
   * @param { ((...args: any[]) => boolean) | Record<string, any> } [filter] 过滤函数或对象条件
   * @param { number } [index=0] 要检查的参数下标
   * @returns { (...args: any[]) => boolean } 标准化后的过滤函数
   */
  filter(filter, index) {
    if (typeof filter === "function") {
      return filter;
    }
    if (index == null) {
      index = 0;
    }
    const result = (...args) => {
      const item = args[index];
      if (filter == null) {
        return true;
      }
      if (filter == item) {
        return true;
      }
      const isCard = get.itemtype(item) === "card";
      for (const key in filter) {
        if (!Object.prototype.hasOwnProperty.call(filter, key)) {
          continue;
        }
        const value = filter[key];
        if (isCard) {
          const proper = Get.#cardProperFunctions.has(key);
          const target = proper ? get[key](item) : item[key];
          if (!matches(value, target)) {
            return false;
          }
        } else if (item[key] != value) {
          return false;
        }
      }
      return true;
    };
    result._filter_args = [filter, index];
    return result;
    function matches(value, target) {
      if (Array.isArray(value)) {
        return value.includes(target);
      }
      return target == value;
    }
  }
  /**
   * 返回玩家本回合牌的使用次数
   * @overload
   * @param { true } card
   * @param { Player } [player = _status.event.player]
   * @returns { number }
   *
   * @overload
   * @param { Card } card
   * @param { Player } [player = _status.event.player]
   * @returns { number }
   *
   * @overload
   * @param { string } card 牌名
   * @param { Player } [player = _status.event.player]
   * @returns { number }
   */
  cardCount(card, player) {
    var num;
    if (player == void 0) {
      player = _status.event.player;
    }
    if (card == true) {
      num = 0;
      var stat = player.getStat("card");
      for (var i in stat) {
        if (typeof stat[i] == "number") {
          num += stat[i];
        }
      }
      return num;
    }
    if (typeof card == "object") {
      card = card.name;
    }
    num = player.getStat("card")[card];
    if (num == void 0) {
      return 0;
    }
    return num;
  }
  /**
   * 返回玩家本回合某个主动技的使用次数
   * @param { string } skill 技能ID
   * @param { Player } [player = _status.event.player]
   * @returns { number }
   */
  skillCount(skill, player) {
    if (player == void 0) {
      player = _status.event.player;
    }
    var num = player.getStat("skill")[skill];
    if (num == void 0) {
      return 0;
    }
    return num;
  }
  /**
   * 返回牌的所有者
   * @param { Card } card
   * @param { 'judge' } [method]
   * @returns { Player | undefined }
   */
  owner(card, method) {
    return game.players.concat(game.dead).find((current) => {
      if (current.judging[0] == card && method != "judge") {
        return true;
      }
      if (card.timeout && card.destiny) {
        const destiny = card.destiny;
        if (destiny == current.node.handcards1 || destiny == current.node.handcards2) {
          return !card.classList.contains("removing");
        } else if (destiny == current.node.equips) {
          return !card.classListContains("removing", "feichu", "emptyequip");
        } else if (destiny == current.node.judges) {
          return !card.classListContains("removing", "feichu");
        } else if (destiny == current.node.expansions) {
          return !card.classListContains("removing");
        }
      }
      let parent = card.parentNode;
      if (parent == current.node.handcards1 || parent == current.node.handcards2) {
        return !card.classList.contains("removing");
      } else if (parent == current.node.equips) {
        return !card.classListContains("removing", "feichu", "emptyequip");
      } else if (parent == current.node.judges) {
        return !card.classListContains("removing", "feichu");
      } else if (parent == current.node.expansions) {
        return !card.classListContains("removing");
      }
      return false;
    });
  }
  noSelected() {
    return ui.selected.buttons.length + ui.selected.cards.length + ui.selected.targets.length == 0;
  }
  population(identity) {
    return identity == void 0 ? game.players.length + game.dead.length : game.players.filter((current) => current.identity == identity).length;
  }
  totalPopulation(identity) {
    return identity == void 0 ? game.players.length + game.dead.length : game.players.concat(game.dead).filter((current) => current.identity == identity).length;
  }
  /**
   * @param { Card | VCard } item
   * @param { string } tag
   */
  cardtag(item, tag) {
    return item.cardid && (get.itemtype(item) == "card" || !item.cards || !item.cards.length || item.name == item.cards[0].name) && _status.cardtag && _status.cardtag[tag] && _status.cardtag[tag].includes(item.cardid) || item.cardtags && item.cardtags.includes(tag);
  }
  tag(item, tag, item2, bool) {
    var result;
    if (get.info(item, bool) && get.info(item, bool).ai && get.info(item, bool).ai.tag) {
      result = get.info(item, bool).ai.tag[tag];
    }
    if (typeof result == "function") {
      return result(item, item2);
    }
    return result;
  }
  sortCard(sort) {
    var func;
    if (sort == "type_sort") {
      func = function(card) {
        var type = get.type(card, null, false);
        var subtype = get.subtype(card, false);
        if (lib.cardType[subtype]) {
          return lib.cardType[subtype];
        }
        if (lib.cardType[type]) {
          return lib.cardType[type];
        }
        switch (type) {
          case "basic":
            return 2;
          case "chess":
            return 1.5;
          case "trick":
            return -1;
          case "delay":
            return -2;
          case "equip":
            return -3;
          default:
            return -4;
        }
      };
    } else if (sort == "suit_sort") {
      func = function(card) {
        if (get.suit(card) == "heart") {
          return 2;
        }
        if (get.suit(card) == "diamond") {
          return 1;
        }
        if (get.suit(card) == "spade") {
          return -1;
        }
        if (get.suit(card) == "club") {
          return -2;
        }
      };
    } else if (sort == "number_sort") {
      func = function(card) {
        return get.number(card) - 7 + 0.5;
      };
    }
    return func;
  }
  difficulty() {
    switch (get.config("difficulty")) {
      case "easy":
        return 1;
      case "normal":
        return 2;
      case "hard":
        return 3;
      default:
        return 1;
    }
  }
  /**
   * 从指定区域获得一张牌
   *
   * @param { string | true | Record<string, any> | ((card: Card) => boolean) } pattern - 筛选条件，可以是牌名、属性对象或过滤函数；若为`true`，则表示任意一张牌
   * @param { boolean | "cardPile" | "discardPile" | "field" } [position] - 筛选区域，默认牌堆+弃牌堆：
   *
   * - cardPile: 仅牌堆
   * - discardPile: 仅弃牌堆
   * - field: 牌堆+弃牌堆+场上
   *
   * > 若为true且name为`string | VCard`类型，则在筛选区域内没有找到卡牌时创建一张`name`条件的牌
   *
   * @param { "top" | "bottom" | "random" } [start] - 遍历方式。默认top
   *
   * - top: 从牌堆/弃牌堆顶自顶向下遍历
   * - bottom: 从牌堆/弃牌堆底自底向上遍历
   * - random: 随机位置遍历
   *
   * @returns { Card | null }
   */
  cardPile(pattern, position, start = "top") {
    let filter;
    let create = false;
    let filtering = true;
    if (pattern === true) {
      filtering = false;
    } else if (typeof pattern === "function") {
      filter = pattern;
    } else if (pattern) {
      if (typeof pattern === "string") {
        filter = (card) => card.name === pattern;
      } else {
        const entries = [];
        for (const key in pattern) {
          const filterVal = pattern[key];
          entries.push({
            key,
            filterVal,
            isArray: Array.isArray(filterVal)
          });
        }
        filter = (card) => {
          for (const { key, filterVal, isArray } of entries) {
            const value = card[key];
            if (!value) {
              continue;
            }
            if (!isArray && value !== filterVal || isArray && !filterVal.includes(value)) {
              return false;
            }
          }
          return true;
        };
      }
      if (position === true) {
        create = true;
      }
    } else {
      console.error("调用get.cardPile()时未传入符合条件的参数name！");
      return null;
    }
    const matches = (card) => !filtering || filter(card);
    const findInPile = (pile, reverse = false) => {
      const nodes = pile.childNodes;
      const length = nodes.length;
      if (!length) {
        return null;
      }
      if (reverse) {
        let index2 = length;
        while (index2--) {
          const card = nodes[index2];
          if (matches(card)) {
            return card;
          }
        }
        return null;
      }
      let index = start === "random" ? get.rand(0, length - 1) : 0;
      let count = 0;
      while (count < length) {
        const card = nodes[index];
        if (matches(card)) {
          return card;
        }
        count++;
        index++;
        if (index === length) {
          index = 0;
        }
      }
      return null;
    };
    if (start === "bottom") {
      if (position !== "cardPile") {
        const card = findInPile(ui.discardPile, true);
        if (card) {
          return card;
        }
      }
      if (position !== "discardPile") {
        const card = findInPile(ui.cardPile, true);
        if (card) {
          return card;
        }
      }
      if (position === "field") {
        for (const current of game.filterPlayer().reverse()) {
          for (const card of reversedFieldCards(current)) {
            if (matches(card)) {
              return card;
            }
          }
        }
      }
      if (create) {
        return game.createCard(pattern);
      }
      return null;
    }
    if (position !== "discardPile") {
      const card = findInPile(ui.cardPile);
      if (card) {
        return card;
      }
    }
    if (position !== "cardPile") {
      const card = findInPile(ui.discardPile);
      if (card) {
        return card;
      }
    }
    if (position === "field") {
      for (const current of game.filterPlayer()) {
        for (const card of current.iterableGetCards("ej")) {
          if (matches(card)) {
            return card;
          }
        }
      }
    }
    if (create) {
      return game.createCard(pattern);
    }
    return null;
    function* reversedFieldCards(player) {
      const judges = player.node.judges.childNodes;
      let index = judges.length;
      while (index--) {
        const card = judges[index];
        if (card.classList.contains("removing") || card.classList.contains("feichu")) {
          continue;
        }
        yield card;
      }
      const equips = player.node.equips.childNodes;
      index = equips.length;
      while (index--) {
        const card = equips[index];
        if (card.classList.contains("removing") || card.classList.contains("feichu") || card.classList.contains("emptyequip")) {
          continue;
        }
        yield card;
      }
    }
  }
  /**
   * 从牌堆获得一张牌
   *
   * @param { string | true | Record<string, any> | ((card: Card) => boolean) } pattern - 筛选条件，可以是牌名、属性对象或过滤函数；若为`true`，则表示任意一张牌
   * @param { "top" | "bottom" | "random" } [start] - 遍历方式。默认top
   *
   * - top: 从牌堆/弃牌堆顶自顶向下遍历
   * - bottom: 从牌堆/弃牌堆底自底向上遍历
   * - random: 随机位置遍历
   *
   * @returns { Card | null }
   */
  cardPile2(pattern, start) {
    return get.cardPile(pattern, "cardPile", start || "top");
  }
  /**
   * 从弃牌堆获得一张牌
   *
   * @param { string | true | Record<string, any> | ((card: Card) => boolean) } pattern - 筛选条件，可以是牌名、属性对象或过滤函数；若为`true`，则表示任意一张牌
   * @param { "top" | "bottom" | "random" } [start] - 遍历方式。默认top
   *
   * - top: 从牌堆/弃牌堆顶自顶向下遍历
   * - bottom: 从牌堆/弃牌堆底自底向上遍历
   * - random: 随机位置遍历
   *
   * @returns { Card | null }
   */
  discardPile(pattern, start) {
    return get.cardPile(pattern, "discardPile", start || "top");
  }
  aiStrategy() {
    switch (get.config("ai_strategy")) {
      case "ai_strategy_1":
        return 1;
      case "ai_strategy_2":
        return 2;
      case "ai_strategy_3":
        return 3;
      case "ai_strategy_4":
        return 4;
      case "ai_strategy_5":
        return 5;
      case "ai_strategy_6":
        return 6;
      default:
        return 1;
    }
  }
  skillintro(name, learn, learn2) {
    var str = "";
    var skills = get.character(name, 3);
    var opacity;
    for (var i = 0; i < skills.length; i++) {
      if (lib.translate[skills[i]] && lib.translate[skills[i] + "_info"] && lib.skill[skills[i]]) {
        if (learn && lib.skill[skills[i]].unique && (learn2 || !lib.skill[skills[i]].gainable)) {
          opacity = "opacity:0.5";
        } else {
          opacity = "";
        }
        var skilltrans = get.translation(skills[i]).slice(0, 2);
        str += '<div class="skill" style="' + opacity + '">【' + skilltrans + '】</div><div style="' + opacity + '">' + get.skillInfoTranslation(skills[i], null, false) + '</div><div style="display:block;height:10px"></div>';
      }
    }
    return str;
  }
  intro(name) {
    var info = lib.character[name];
    var str = "性别：" + get.translation(info[0]) + "<br/>";
    str += "势力：" + get.translation(info[1]) + "<br/>";
    str += "体力：" + get.translation(info[2]) + "<br/>";
    str += "技能：";
    if (info[3].length) {
      str += get.translation(info[3][0]);
      for (var i = 1; i < info[3].length; i++) {
        str += "、" + get.translation(info[3][i]);
      }
    }
    return str;
  }
  storageintro(type, content, player, dialog, skill) {
    switch (type) {
      case "mark": {
        if (content > 0) {
          return "共有" + content + "个标记";
        }
        return false;
      }
      case "turn": {
        if (content > 0) {
          return "剩余" + content + "个回合";
        }
        return false;
      }
      case "time": {
        if (content > 0) {
          return "剩余" + content + "次";
        }
        return false;
      }
      case "limited": {
        if (content) {
          return "已发动";
        }
        return "未发动";
      }
      case "qidingSkill": {
        if (content) {
          return "此事已成";
        }
        return "契约未定";
      }
      case "info": {
        return lib.translate[skill + "_info"];
      }
      case "cardCount": {
        if (Array.isArray(content)) {
          return "共有" + get.cnNumber(content.length) + "张牌";
        }
        return false;
      }
      case "expansion": {
        content = player.getCards("x", function(card) {
          return card.hasGaintag(skill);
        });
        if (dialog && content.length) {
          dialog.addAuto(content);
        } else {
          return "没有卡牌";
        }
        return false;
      }
      case "card":
      case "cards": {
        if (get.itemtype(content) == "card") {
          content = [content];
        }
        if (dialog && get.itemtype(content) == "cards") {
          dialog.addAuto(content);
        } else {
          if (content && content.length) {
            return get.translation(content);
          }
        }
        if (Array.isArray(content) && !content.length) {
          return "没有卡牌";
        }
        return false;
      }
      case "player":
      case "players": {
        if (get.itemtype(content) == "player") {
          content = [content];
        }
        if (dialog && get.itemtype(content) == "players") {
          dialog.addAuto(content);
          return false;
        } else {
          if (content && content.length) {
            return get.translation(content);
          }
          return false;
        }
      }
      case "character":
      case "characters": {
        if (typeof content == "string") {
          content = [content];
        }
        if (dialog && Array.isArray(content)) {
          dialog.addAuto([content, "character"]);
          return false;
        } else {
          if (content && content.length) {
            return get.translation(content);
          }
          return false;
        }
      }
      default: {
        if (typeof type == "string") {
          type = type.replace(/#/g, content);
          type = type.replace(/&/g, get.cnNumber(content));
          type = type.replace(/\$/g, get.translation(content));
          return type;
        } else if (typeof type == "function") {
          return type(content, player, skill);
        }
        return false;
      }
    }
  }
  nodeintro(node, simple, evt, uiintro) {
    uiintro ??= ui.create.dialog("hidden", "notouchscroll");
    uiintro.setAttribute("id", "nodeintro");
    if (node.classList.contains("player") && !node.name) {
      return uiintro;
    }
    var i, translation, intro, str;
    if (node._nointro) {
      return;
    }
    let created = false;
    const createButtons = function(nameskin, avatarSetter) {
      const srcBase = get.skinPath(nameskin);
      if (!srcBase) {
        return;
      }
      game.getFileList(
        srcBase,
        (folders, files) => {
          if (!files.length) {
            return;
          }
          if (!created) {
            created = true;
            uiintro.add('<div class="text center">更改皮肤</div>');
          }
          const avatars = ui.create.div(".buttons.smallzoom.scrollbuttons");
          lib.setMousewheel(avatars);
          uiintro.add(avatars);
          const originButton = ui.create.div(".button.character.pointerdiv", avatars, function() {
            delete lib.config.skin[nameskin];
            if (lib.characterSubstitute[nameskin]) {
              for (const list2 of lib.characterSubstitute[nameskin]) delete lib.config.skin[list2[0]];
            }
            avatarSetter("origin");
            game.saveConfig("skin", lib.config.skin);
          });
          originButton.setBackground(nameskin, "character", "noskin");
          const originSkin = ui.create.caption(`<div class="text" data-nature=shenmm style="font-size: 12px">经典形象</div>`, originButton);
          originSkin.style.left = "1px";
          originSkin.style.bottom = "-1px";
          files.forEach((file) => {
            const src = `${srcBase}${file}`, skinname = file;
            const button = ui.create.div(".button.character.pointerdiv", avatars, function() {
              lib.config.skin[nameskin] = [skinname, src];
              if (lib.characterSubstitute[nameskin]) {
                for (const list2 of lib.characterSubstitute[nameskin]) {
                  const sub = list2[0], [fold, prefix] = skinname.split(".");
                  lib.config.skin[sub] = [skinname, `${srcBase}${fold}/${sub}.${prefix}`];
                }
              }
              avatarSetter(src);
              game.saveConfig("skin", lib.config.skin);
            });
            button.setBackgroundImage(src);
            const skinCaption = ui.create.caption(`<div class="text" data-nature=shenmm style="font-size: 12px">${get.translation(skinname.slice(0, -4))}</div>`, button);
            skinCaption.style.left = "1px";
            skinCaption.style.bottom = "-1px";
          });
        },
        () => {
        }
      );
    };
    if (typeof node._customintro == "function") {
      if (node._customintro(uiintro, evt) === false) {
        return;
      }
      if (evt) {
        lib.placePoppedDialog(uiintro, evt);
      }
    } else if (Array.isArray(node._customintro)) {
      var caption = node._customintro[0];
      var content = node._customintro[1];
      if (typeof caption == "function") {
        caption = caption(node);
      }
      if (typeof content == "function") {
        content = content(node);
      }
      uiintro.add(caption);
      uiintro.add('<div class="text center" style="padding-bottom:5px">' + content + "</div>");
    } else if (node.classList.contains("player") || node.linkplayer) {
      if (node.linkplayer) {
        node = node.link;
      }
      let capt = get.translation(node.name);
      const characterInfo = get.character(node.name), sex = node.sex || characterInfo[0];
      if (sex && sex != "unknown" && lib.config.show_sex) {
        capt += `&nbsp;&nbsp;${sex == "none" ? "无" : get.translation(sex)}`;
      }
      const group = node.group;
      if (group && group != "unknown" && lib.config.show_group) {
        capt += `&nbsp;&nbsp;${get.translation(group)}`;
      }
      uiintro.add(capt);
      if (lib.characterTitle[node.name]) {
        uiintro.addText(get.colorspan(lib.characterTitle[node.name]));
      }
      if (lib.characterAppend[node.name]) {
        uiintro.addText(get.colorspan(lib.characterAppend[node.name]));
      }
      if (lib.config.show_sortPack) {
        for (let packname in lib.characterPack) {
          if (node.name in lib.characterPack[packname]) {
            let pack = lib.translate[packname + "_character_config"], sort;
            if (lib.characterSort[packname]) {
              let sorted = lib.characterSort[packname];
              for (let sortname in sorted) {
                if (sorted[sortname].includes(node.name)) {
                  sort = `<span style = "font-size:small">${lib.translate[sortname]}</span>`;
                  break;
                }
              }
            }
            const sortPack = document.createElement("div");
            sortPack.innerHTML = `${pack}${sort ? `<br>[${sort}]` : ""}`;
            sortPack.appendChild(document.createElement("hr"));
            sortPack.insertBefore(document.createElement("hr"), sortPack.firstChild);
            uiintro.add(sortPack);
            break;
          }
        }
      }
      if (get.characterInitFilter(node.name)) {
        const initFilters = get.characterInitFilter(node.name).filter((tag) => {
          if (!lib.characterInitFilter[node.name]) {
            return true;
          }
          return lib.characterInitFilter[node.name](tag) !== false;
        });
        if (initFilters.length) {
          const str2 = initFilters.reduce((strx, stry) => strx + lib.InitFilter[stry] + "<br>", "").slice(0, -4);
          uiintro.addText(str2);
        }
      }
      var skills = node.getSkills(null, false, false).slice(0);
      var skills2 = game.filterSkills(skills, node);
      if (node == game.me && node.hiddenSkills.length) {
        skills.addArray(node.hiddenSkills);
      }
      for (var i in node.disabledSkills) {
        if (node.disabledSkills[i].length == 1 && node.disabledSkills[i][0] == i + "_awake" && !node.hiddenSkills.includes(i)) {
          skills.add(i);
        }
      }
      for (i = 0; i < skills.length; i++) {
        if (lib.skill[skills[i]] && (lib.skill[skills[i]].nopop || lib.skill[skills[i]].equipSkill)) {
          continue;
        }
        if (lib.translate[skills[i] + "_info"]) {
          if (lib.translate[skills[i] + "_ab"]) {
            translation = lib.translate[skills[i] + "_ab"];
          } else {
            translation = get.translation(skills[i]);
            if (!lib.skill[skills[i]].nobracket) {
              translation = `【${translation.slice(0, 2)}】`;
            }
          }
          if (node.forbiddenSkills[skills[i]]) {
            var forbidstr = '<div style="opacity:0.5"><div class="skill">' + translation + "</div><div>";
            if (node.forbiddenSkills[skills[i]].length) {
              forbidstr += "（与" + get.translation(node.forbiddenSkills[skills[i]]) + "冲突）<br>";
            } else {
              forbidstr += "（双将禁用）<br>";
            }
            forbidstr += get.skillInfoTranslation(skills[i], node, false) + "</div></div>";
            uiintro.add(forbidstr);
          } else if (!skills2.includes(skills[i])) {
            if (lib.skill[skills[i]].preHidden && get.mode() == "guozhan") {
              uiintro.add('<div><div class="skill" style="opacity:0.5">' + translation + '</div><div><span style="opacity:0.5">' + get.skillInfoTranslation(skills[i], node, false) + '</span><br><div class="underlinenode on gray" style="position:relative;padding-left:0;padding-top:7px">预亮技能</div></div></div>');
              var underlinenode = uiintro.content.lastChild.querySelector(".underlinenode");
              if (_status.prehidden_skills.includes(skills[i])) {
                underlinenode.classList.remove("on");
              }
              underlinenode.link = skills[i];
              underlinenode.listen(ui.click.hiddenskill);
            } else {
              uiintro.add('<div style="opacity:0.5"><div class="skill">' + translation + "</div><div>" + get.skillInfoTranslation(skills[i], node, false) + "</div></div>");
            }
          } else if (lib.skill[skills[i]].temp || !node.skills.includes(skills[i]) || lib.skill[skills[i]].thundertext) {
            if (lib.skill[skills[i]].frequent || lib.skill[skills[i]].subfrequent) {
              uiintro.add('<div><div class="skill thundertext thunderauto">' + translation + '</div><div class="thundertext thunderauto">' + get.skillInfoTranslation(skills[i], node, false) + '<br><div class="underlinenode on gray" style="position:relative;padding-left:0;padding-top:7px">自动发动</div></div></div>');
              var underlinenode = uiintro.content.lastChild.querySelector(".underlinenode");
              if (lib.skill[skills[i]].frequent) {
                if (lib.config.autoskilllist.includes(skills[i])) {
                  underlinenode.classList.remove("on");
                }
              }
              if (lib.skill[skills[i]].subfrequent) {
                for (var j = 0; j < lib.skill[skills[i]].subfrequent.length; j++) {
                  if (lib.config.autoskilllist.includes(skills[i] + "_" + lib.skill[skills[i]].subfrequent[j])) {
                    underlinenode.classList.remove("on");
                  }
                }
              }
              if (lib.config.autoskilllist.includes(skills[i])) {
                underlinenode.classList.remove("on");
              }
              underlinenode.link = skills[i];
              underlinenode.listen(ui.click.autoskill2);
            } else {
              uiintro.add('<div><div class="skill thundertext thunderauto">' + translation + '</div><div class="thundertext thunderauto">' + get.skillInfoTranslation(skills[i], node, false) + "</div></div>");
            }
          } else if (lib.skill[skills[i]].frequent || lib.skill[skills[i]].subfrequent) {
            uiintro.add('<div><div class="skill">' + translation + "</div><div>" + get.skillInfoTranslation(skills[i], node, false) + '<br><div class="underlinenode on gray" style="position:relative;padding-left:0;padding-top:7px">自动发动</div></div></div>');
            var underlinenode = uiintro.content.lastChild.querySelector(".underlinenode");
            if (lib.skill[skills[i]].frequent) {
              if (lib.config.autoskilllist.includes(skills[i])) {
                underlinenode.classList.remove("on");
              }
            }
            if (lib.skill[skills[i]].subfrequent) {
              for (var j = 0; j < lib.skill[skills[i]].subfrequent.length; j++) {
                if (lib.config.autoskilllist.includes(skills[i] + "_" + lib.skill[skills[i]].subfrequent[j])) {
                  underlinenode.classList.remove("on");
                }
              }
            }
            if (lib.config.autoskilllist.includes(skills[i])) {
              underlinenode.classList.remove("on");
            }
            underlinenode.link = skills[i];
            underlinenode.listen(ui.click.autoskill2);
          } else if (lib.skill[skills[i]].clickable && node.isIn() && node.isUnderControl(true)) {
            var intronode = uiintro.add('<div><div class="skill">' + translation + "</div><div>" + get.skillInfoTranslation(skills[i], node, false) + '<br><div class="menubutton skillbutton" style="position:relative;margin-top:5px">点击发动</div></div></div>').querySelector(".skillbutton");
            if (!_status.gameStarted || lib.skill[skills[i]].clickableFilter && !lib.skill[skills[i]].clickableFilter(node)) {
              intronode.classList.add("disabled");
              intronode.style.opacity = 0.5;
            } else {
              intronode.link = node;
              intronode.func = lib.skill[skills[i]].clickable;
              intronode.classList.add("pointerdiv");
              intronode.listen(() => uiintro.close());
              intronode.listen(ui.click.skillbutton);
            }
          } else {
            uiintro.add('<div><div class="skill">' + translation + "</div><div>" + get.skillInfoTranslation(skills[i], node, false) + "</div></div>");
          }
          if (lib.translate[skills[i] + "_append"]) {
            uiintro._place_text = uiintro.add('<div class="text">' + lib.translate[skills[i] + "_append"] + "</div>");
          }
        }
      }
      if (lib.config.right_range && _status.gameStarted) {
        uiintro.add(ui.create.div(".placeholder"));
        var table, tr, td;
        table = document.createElement("table");
        tr = document.createElement("tr");
        table.appendChild(tr);
        td = document.createElement("td");
        td.innerHTML = "距离";
        tr.appendChild(td);
        td = document.createElement("td");
        td.innerHTML = "手牌";
        tr.appendChild(td);
        td = document.createElement("td");
        td.innerHTML = "行动";
        tr.appendChild(td);
        td = document.createElement("td");
        td.innerHTML = "伤害";
        tr.appendChild(td);
        tr = document.createElement("tr");
        table.appendChild(tr);
        td = document.createElement("td");
        if (node == game.me || !game.me || !game.me.isIn()) {
          td.innerHTML = "-";
        } else {
          var dist1 = get.numStr(Math.max(1, game.me.distanceTo(node)));
          var dist2 = get.numStr(Math.max(1, node.distanceTo(game.me)));
          if (dist1 == dist2) {
            td.innerHTML = dist1;
          } else {
            td.innerHTML = dist1 + "/" + dist2;
          }
        }
        tr.appendChild(td);
        td = document.createElement("td");
        let handcardLimit = node.getHandcardLimit();
        td.innerHTML = `${node.countCards("h")}/${handcardLimit >= 114514 ? "∞" : handcardLimit}`;
        tr.appendChild(td);
        td = document.createElement("td");
        td.innerHTML = node.phaseNumber;
        tr.appendChild(td);
        td = document.createElement("td");
        (function() {
          let num = 0;
          for (var j2 = 0; j2 < node.stat.length; j2++) {
            if (typeof node.stat[j2].damage == "number") {
              num += node.stat[j2].damage;
            }
          }
          td.innerHTML = num;
        })();
        tr.appendChild(td);
        table.style.width = "calc(100% - 20px)";
        table.style.marginLeft = "10px";
        uiintro.content.appendChild(table);
        if (!lib.config.show_favourite) {
          table.style.paddingBottom = "5px";
        }
      }
      if (!simple || get.is.phoneLayout()) {
        var es = node.getCards("e");
        for (var i = 0; i < es.length; i++) {
          const special = [es[i]].concat(es[i].cards || []).find((j2) => j2.name == es[i].name && lib.card[j2.name]?.cardPrompt);
          var str = special ? lib.card[special.name].cardPrompt(special, node) : lib.translate[es[i].name + "_info"];
          uiintro.add('<div><div class="skill">' + es[i].outerHTML + "</div><div>" + str + "</div></div>");
          uiintro.content.lastChild.querySelector(".skill>.card").style.transform = "";
          if (lib.translate[es[i].name + "_append"]) {
            uiintro.add('<div class="text">' + lib.translate[es[i].name + "_append"] + "</div>");
          }
        }
        var js = node.getCards("j");
        for (var i = 0; i < js.length; i++) {
          const Vcard2 = js[i][js[i].cardSymbol];
          if (js[i].viewAs && Vcard2.cards.length == 1 && js[i].viewAs != Vcard2.cards[0].name) {
            let html = Vcard2.cards[0].outerHTML;
            let cardInfo2 = lib.card[js[i].viewAs], showCardIntro2 = true;
            if (cardInfo2.blankCard) {
              var cardOwner = get.owner(js[i]);
              if (cardOwner && !cardOwner.isUnderControl(true)) {
                showCardIntro2 = false;
              }
            }
            if (!showCardIntro2) {
              html = ui.create.button(js[i], "blank").outerHTML;
            }
            uiintro.add(`<div><div class="skill">${html}</div><div>${lib.translate[js[i].viewAs]}：${lib.card[js[i].viewAs]?.cardPrompt?.(js[i], node) || lib.translate[`${js[i].viewAs}_info`]}</div></div>`);
          } else {
            uiintro.add(`<div><div class="skill">${js[i].outerHTML}</div><div>${lib.translate[js[i].name]}：${lib.card[js[i].name]?.cardPrompt?.(js[i], node) || lib.translate[`${js[i].name}_info`]}</div></div>`);
          }
          uiintro.content.lastChild.querySelector(".skill>.card").style.transform = "";
        }
        if (get.is.phoneLayout()) {
          var markCoutainer = ui.create.div(".mark-container.marks");
          for (var i in node.marks) {
            var nodemark = node.marks[i].cloneNode(true);
            nodemark.classList.add("pointerdiv");
            nodemark.link = node.marks[i];
            nodemark.style.transform = "";
            markCoutainer.appendChild(nodemark);
            nodemark.listen(function() {
              uiintro.noresume = true;
              var rect = this.link.getBoundingClientRect();
              ui.click.intro.call(this.link, {
                clientX: rect.left + rect.width,
                clientY: rect.top + rect.height / 2
              });
              if (lib.config.touchscreen) {
                uiintro._close();
              }
            });
          }
          if (markCoutainer.childElementCount) {
            uiintro.addText("标记");
            uiintro.add(markCoutainer);
          }
        }
      }
      if (!game.observe && _status.gameStarted && game.me && node != game.me) {
        ui.throwEmotion = [];
        uiintro.addText("发送交互表情");
        var click = function() {
          if (_status.dragged) {
            return;
          }
          if (_status.justdragged) {
            return;
          }
          if (_status.throwEmotionWait) {
            return;
          }
          var emotion = this.link;
          if (game.online) {
            game.send("throwEmotion", node, emotion);
          } else {
            game.me.throwEmotion(node, emotion);
          }
          uiintro._close();
          _status.throwEmotionWait = true;
          setTimeout(
            function() {
              _status.throwEmotionWait = false;
              if (ui.throwEmotion) {
                for (var i2 of ui.throwEmotion) {
                  i2.classList.remove("exclude");
                }
              }
            },
            emotion == "flower" || emotion == "egg" ? 500 : 5e3
          );
        };
        var td;
        var table = document.createElement("div");
        table.classList.add("add-setting");
        table.style.margin = "0";
        table.style.width = "100%";
        table.style.position = "relative";
        var listi = ["flower", "egg"];
        for (var i = 0; i < listi.length; i++) {
          td = ui.create.div(".menubutton.reduce_radius.pointerdiv.tdnode");
          ui.throwEmotion.add(td);
          if (_status.throwEmotionWait) {
            td.classList.add("exclude");
          }
          td.link = listi[i];
          table.appendChild(td);
          td.innerHTML = "<span>" + get.translation(listi[i]) + "</span>";
          td.addEventListener(lib.config.touchscreen ? "touchend" : "click", click);
        }
        uiintro.content.appendChild(table);
        table = document.createElement("div");
        table.classList.add("add-setting");
        table.style.margin = "0";
        table.style.width = "100%";
        table.style.position = "relative";
        var listi = ["wine", "shoe"];
        if (game.me.storage.zhuSkill_shanli) {
          listi = ["yuxisx", "jiasuo"];
        }
        for (var i = 0; i < listi.length; i++) {
          td = ui.create.div(".menubutton.reduce_radius.pointerdiv.tdnode");
          ui.throwEmotion.add(td);
          if (_status.throwEmotionWait) {
            td.classList.add("exclude");
          }
          td.link = listi[i];
          table.appendChild(td);
          td.innerHTML = "<span>" + get.translation(listi[i]) + "</span>";
          td.addEventListener(lib.config.touchscreen ? "touchend" : "click", click);
        }
        uiintro.content.appendChild(table);
      }
      var modepack = lib.characterPack["mode_" + get.mode()];
      if (lib.config.show_favourite && lib.character[node.name] && game.players.includes(node) && (!modepack || !modepack[node.name]) && (!simple || get.is.phoneLayout())) {
        var addFavourite = ui.create.div(".text.center.pointerdiv");
        addFavourite.link = node.name;
        addFavourite.style.marginRight = "15px";
        if (lib.config.favouriteCharacter.includes(node.name)) {
          addFavourite.innerHTML = "移除收藏";
        } else {
          addFavourite.innerHTML = "添加收藏";
        }
        addFavourite.listen(ui.click.favouriteCharacter);
        uiintro.add(addFavourite);
      }
      if (!simple || get.is.phoneLayout()) {
        if (!node.name.startsWith("unknown")) {
          let viewInfo = ui.create.div(".text.center.pointerdiv");
          viewInfo.link = node;
          viewInfo.innerHTML = "查看资料";
          viewInfo.listen(function() {
            let player2 = this.link;
            let audioName = player2.skin.name || player2.name1 || player2.name;
            ui.click.charactercard(player2.name1 || player2.name, null, null, true, player2.node.avatar, audioName);
          });
          uiintro.add(viewInfo);
        }
      }
      if ((lib.config.change_skin || lib.skin) && (!simple || get.is.phoneLayout())) {
        [node.name1, node.name2].forEach((nameskin, index) => {
          if (nameskin) {
            createButtons(nameskin, (src) => {
              const avatar = node.node[index ? "avatar2" : "avatar"];
              if (src === "origin") avatar.setBackground(nameskin, "character");
              else avatar.style.backgroundImage = `url('${src}')`;
            });
          }
        });
      }
      uiintro.add(ui.create.div(".placeholder.slim"));
    } else if (node.classList.contains("mark") && node.info && node.parentNode && node.parentNode.parentNode && node.parentNode.parentNode.classList.contains("player")) {
      var info = node.info;
      var player = node.parentNode.parentNode;
      if (info.name) {
        if (typeof info.name == "function") {
          var named = info.name(player.storage[node.skill], player);
          if (named) {
            uiintro.add(named);
          }
        } else {
          uiintro.add(info.name);
        }
      } else if (info.name !== false) {
        uiintro.add(get.translation(node.skill));
      }
      if (typeof info.id == "string" && info.id.startsWith("subplayer") && player.isUnderControl(true) && player.storage[info.id] && !_status.video) {
        var storage = player.storage[info.id];
        uiintro.addText("当前体力：" + storage.hp + "/" + storage.maxHp);
        if (storage.hs.length) {
          uiintro.addText("手牌区");
          uiintro.addSmall(storage.hs);
        }
        if (storage.es.length) {
          uiintro.addText("装备区");
          uiintro.addSmall(storage.es);
        }
      }
      if (typeof info.mark == "function") {
        var stint = info.mark(uiintro, player.storage[node.skill], player, evt, node.skill);
        if (stint instanceof Promise) {
          uiintro.hide();
          stint.then(() => {
            uiintro.show();
            if (evt) {
              lib.placePoppedDialog(uiintro, evt);
            }
          });
        } else if (stint) {
          var placetext = uiintro.add('<div class="text" style="display:inline">' + stint + "</div>");
          if (!stint.startsWith('<div class="skill"')) {
            uiintro._place_text = placetext;
          }
        }
      } else {
        var stint = get.storageintro(info.content, player.storage[node.skill], player, uiintro, node.skill);
        if (stint) {
          if (stint[0] == "@") {
            uiintro.add('<div class="caption">' + stint.slice(1) + "</div>");
          } else {
            var placetext = uiintro.add('<div class="text" style="display:inline">' + stint + "</div>");
            if (!stint.startsWith('<div class="skill"')) {
              uiintro._place_text = placetext;
            }
          }
        }
      }
      uiintro.add(ui.create.div(".placeholder.slim"));
    } else if (node.classList.contains("card")) {
      if (ui.arena.classList.contains("observe") && node.parentNode.classList.contains("handcards")) {
        return;
      }
      var name = node.name, Vcard = node[node.cardSymbol] || false, trueCard = node;
      if (node.parentNode.cardMod) {
        var moded = false;
        for (var i in node.parentNode.cardMod) {
          var item = node.parentNode.cardMod[i](node);
          if (Array.isArray(item)) {
            moded = true;
            uiintro.add(item[0]);
            uiintro._place_text = uiintro.add('<div class="text" style="display:inline">' + item[1] + "</div>");
          }
        }
        if (moded) {
          return uiintro;
        }
      }
      if (node.link?.name && lib.card[node.link.name]) {
        name = node.link.name;
        Vcard = node.link[node.link.cardSymbol] || false;
        trueCard = node.link;
      }
      var cardPosition = get.position(trueCard);
      if ((cardPosition === "e" || cardPosition === "j") && trueCard.viewAs && trueCard.viewAs != name || Vcard && (Vcard.cards.length != 1 || Vcard.cards[0].name != name)) {
        uiintro.add(get.translation(trueCard.viewAs));
        var cardInfo = lib.card[trueCard.viewAs], showCardIntro = true;
        var cardOwner = get.owner(trueCard);
        if (cardInfo.blankCard) {
          if (cardOwner && !cardOwner.isUnderControl(true)) {
            showCardIntro = false;
          }
        }
        if (cardOwner && showCardIntro) {
          uiintro.isNotCard = true;
        }
        name = trueCard.viewAs;
      } else {
        if (node.extraEquip) {
          name = node.extraEquip[1];
          uiintro.add(`${get.translation(node.extraEquip[0])} ${get.translation(node.extraEquip[1])}`);
        } else {
          uiintro.add(get.translation(node));
        }
      }
      if (node._banning) {
        var clickBanned = function() {
          var banned2 = lib.config[this.bannedname] || [];
          if (banned2.includes(name)) {
            banned2.remove(name);
          } else {
            banned2.push(name);
          }
          game.saveConfig(this.bannedname, banned2);
          this.classList.toggle("on");
          if (node.updateBanned) {
            node.updateBanned();
          }
        };
        var modeorder = lib.config.modeorder || [];
        for (var i in lib.mode) {
          modeorder.add(i);
        }
        var list = [];
        uiintro.contentContainer.listen(function(e) {
          ui.click.touchpop();
          e.stopPropagation();
        });
        for (var i = 0; i < modeorder.length; i++) {
          if (node._banning == "online") {
            if (!lib.mode[modeorder[i]].connect) {
              continue;
            }
          } else if (modeorder[i] == "connect" || modeorder[i] == "brawl") {
            continue;
          }
          if (lib.config.all.mode.includes(modeorder[i])) {
            list.push(modeorder[i]);
          }
        }
        if (lib.card[name] && lib.card[name].type == "trick") {
          list.push("zhinang_tricks");
        }
        var page = ui.create.div(".menu-buttons.configpopped", uiintro.content);
        var banall = false;
        for (var i = 0; i < list.length; i++) {
          var cfg = ui.create.div(".config", list[i] == "zhinang_tricks" ? "设为智囊" : lib.translate[list[i]] + "模式", page);
          cfg.classList.add("toggle");
          if (list[i] == "zhinang_tricks") {
            cfg.bannedname = (node._banning == "offline" ? "" : "connect_") + "zhinang_tricks";
          } else if (node._banning == "offline") {
            cfg.bannedname = list[i] + "_bannedcards";
          } else {
            cfg.bannedname = "connect_" + list[i] + "_bannedcards";
          }
          cfg.listen(clickBanned);
          ui.create.div(ui.create.div(cfg));
          var banned = lib.config[cfg.bannedname] || [];
          if (banned.includes(name) == (list[i] == "zhinang_tricks")) {
            cfg.classList.add("on");
            banall = true;
          }
        }
        ui.create.div(".menubutton.pointerdiv", banall ? "全部禁用" : "全部启用", uiintro.content, function() {
          if (this.innerHTML == "全部禁用") {
            for (var i2 = 0; i2 < page.childElementCount; i2++) {
              if (page.childNodes[i2].bannedname.indexOf("zhinang_tricks") == -1 && page.childNodes[i2].bannedname && page.childNodes[i2].classList.contains("on")) {
                clickBanned.call(page.childNodes[i2]);
              }
            }
            this.innerHTML = "全部启用";
          } else {
            for (var i2 = 0; i2 < page.childElementCount; i2++) {
              if (page.childNodes[i2].bannedname.indexOf("zhinang_tricks") == -1 && page.childNodes[i2].bannedname && !page.childNodes[i2].classList.contains("on")) {
                clickBanned.call(page.childNodes[i2]);
              }
            }
            this.innerHTML = "全部禁用";
          }
        }).style.marginTop = "-10px";
        ui.create.div(".placeholder.slim", uiintro.content);
      } else {
        if (lib.translate[name + "_info"]) {
          if (!uiintro.nosub) {
            if (lib.card[name] && lib.card[name].derivation) {
              if (typeof lib.card[name].derivation == "string") {
                uiintro.add('<div class="text center">来源：' + get.translation(lib.card[name].derivation) + "</div>");
              } else if (lib.card[name].derivationpack) {
                uiintro.add('<div class="text center">来源：' + get.translation(lib.card[name].derivationpack + "_card_config") + "包</div>");
              }
            }
            let typeinfo = "";
            if (lib.card[name] && lib.card[name].unique) {
              typeinfo += "特殊" + get.translation(lib.card[name].type) + "牌";
            } else if (lib.card[name] && lib.card[name].type && lib.translate[lib.card[name].type]) {
              typeinfo += get.translation(lib.card[name].type) + "牌";
            }
            let vcard = get.owner(node)?.getVCards(get.position(node))?.find((card) => card.cards?.includes(node));
            if (get.subtypes(vcard || node, get.owner(node))?.length) {
              typeinfo += "-" + get.subtypes(vcard || node, get.owner(node)).map((type) => get.translation(type)).join("/");
            }
            if (typeinfo) {
              uiintro.add('<div class="text center">' + typeinfo + "</div>");
            }
            if (lib.card[name].unique && lib.card[name].type == "equip") {
              if (lib.cardPile.guozhan && lib.cardPack.guozhan.includes(name)) {
                uiintro.add('<div class="text center">专属装备</div>').style.marginTop = "-5px";
              } else {
                uiintro.add('<div class="text center">特殊装备</div>').style.marginTop = "-5px";
              }
            }
            if (lib.card[name] && lib.card[name].addinfomenu) {
              uiintro.add('<div class="text center">' + lib.card[name].addinfomenu + "</div>");
            }
            if (get.subtype(name, false) == "equip1") {
              var added = false;
              if (lib.card[name] && lib.card[name].distance) {
                var dist = lib.card[name].distance;
                if (dist.attackFrom) {
                  added = true;
                  const rangeCard = Vcard || trueCard[trueCard.cardSymbol] || (!trueCard.classList.contains("emptyequip") && lib.card[trueCard.name] ? trueCard : false);
                  const owner = get.owner(node);
                  const range = owner && rangeCard ? owner.getEquipRange([rangeCard]) : -dist.attackFrom + 1;
                  uiintro.add('<div class="text center">攻击范围：' + range + "</div>");
                }
              }
              if (!added) {
                uiintro.add('<div class="text center">攻击范围：1</div>');
              }
            }
          }
          if (lib.card[name].cardPrompt) {
            var str = lib.card[name].cardPrompt(node.link || node, get.owner(node)), placetext = uiintro.add('<div class="text" style="display:inline">' + str + "</div>");
            if (!str.startsWith('<div class="skill"')) {
              uiintro._place_text = placetext;
            }
          } else if (lib.translate[name + "_info"]) {
            var placetext = uiintro.add('<div class="text" style="display:inline">' + lib.translate[name + "_info"] + "</div>");
            if (!lib.translate[name + "_info"].startsWith('<div class="skill"')) {
              uiintro._place_text = placetext;
            }
          }
          if (get.is.yingbianConditional(node.link || node)) {
            const yingbianEffects = get.yingbianEffects(node.link || node);
            if (!yingbianEffects.length) {
              const defaultYingbianEffect = get.defaultYingbianEffect(node.link || node);
              if (lib.yingbian.prompt.has(defaultYingbianEffect)) {
                yingbianEffects.push(defaultYingbianEffect);
              }
            }
            if (yingbianEffects.length && showCardIntro) {
              uiintro.add(`<div class="text" style="font-family: yuanli">应变：${yingbianEffects.map((value) => lib.yingbian.prompt.get(value)).join("；")}</div>`);
            }
          }
          if (lib.translate[name + "_append"]) {
            uiintro.add('<div class="text" style="display:inline">' + lib.translate[name + "_append"] + "</div>");
          }
          if (uiintro.isNotCard) {
            if (Vcard?.cards?.length) {
              uiintro.add('<div class="text center">—— 对应实体牌 ——</div>');
              uiintro.addSmall(Vcard.cards);
            } else {
              uiintro.add('<div class="text center">（这是一张虚拟牌）</div>');
            }
          }
          if (node.gaintag?.length) {
            let gaintag = node.gaintag.map((tag) => {
              let translate = get.translation(tag);
              if (translate === tag && tag.startsWith("eternal_")) {
                translate = get.translation(tag.slice(8));
              }
              if (translate === "invisible") {
                return "";
              }
              return translate;
            }).filter((tag) => tag.length);
            if (gaintag?.length) {
              uiintro.add(" ");
              uiintro.add(`<div class="text" style="display:inline">此牌标签：${gaintag}</div>`);
            }
          }
        }
        uiintro.add(ui.create.div(".placeholder.slim"));
      }
    } else if (node.classList.contains("character")) {
      const character = node.link, characterInfo = get.character(node.link);
      let capt = get.translation(character);
      if (characterInfo) {
        const infoSex = characterInfo[0];
        if (infoSex && lib.config.show_sex) {
          capt += `&nbsp;&nbsp;${infoSex == "none" ? "无" : lib.translate[infoSex]}`;
        }
        const infoGroup = characterInfo[1];
        if (infoGroup && lib.config.show_group) {
          const group = get.is.double(character, true);
          if (group) {
            capt += `&nbsp;&nbsp;${group.map((value) => get.translation(value)).join("/")}`;
          } else {
            capt += `&nbsp;&nbsp;${lib.translate[infoGroup]}`;
          }
        }
      }
      uiintro.add(capt);
      if (lib.characterTitle[node.link]) {
        uiintro.addText(get.colorspan(lib.characterTitle[node.link]));
      }
      if (lib.characterAppend[node.link]) {
        uiintro.addText(get.colorspan(lib.characterAppend[node.link]));
      }
      if (lib.config.show_sortPack) {
        for (let packname in lib.characterPack) {
          if (node.link in lib.characterPack[packname]) {
            let pack = lib.translate[packname + "_character_config"], sort;
            if (lib.characterSort[packname]) {
              let sorted = lib.characterSort[packname];
              for (let sortname in sorted) {
                if (sorted[sortname].includes(node.link)) {
                  sort = `<span style = "font-size:small">[${lib.translate[sortname]}]</span>`;
                  break;
                }
              }
            }
            const sortPack = document.createElement("div");
            sortPack.innerHTML = `${pack}${sort ? `<br>${sort}` : ""}`;
            sortPack.appendChild(document.createElement("hr"));
            sortPack.insertBefore(document.createElement("hr"), sortPack.firstChild);
            uiintro.add(sortPack);
            break;
          }
        }
      }
      if (get.characterInitFilter(node.link)) {
        const initFilters = get.characterInitFilter(node.link).filter((tag) => {
          if (!lib.characterInitFilter[node.link]) {
            return true;
          }
          return lib.characterInitFilter[node.link](tag) !== false;
        });
        if (initFilters.length) {
          const str2 = initFilters.reduce((strx, stry) => strx + lib.InitFilter[stry] + "<br>", "").slice(0, -4);
          uiintro.addText(str2);
        }
      }
      if (node._banning) {
        var clickBanned = function() {
          var banned2 = lib.config[this.bannedname] || [];
          if (banned2.includes(character)) {
            banned2.remove(character);
          } else {
            banned2.push(character);
          }
          game.saveConfig(this.bannedname, banned2);
          this.classList.toggle("on");
          if (node.updateBanned) {
            node.updateBanned();
          }
        };
        var modeorder = lib.config.modeorder || [];
        for (var i in lib.mode) {
          modeorder.add(i);
        }
        var list = [];
        uiintro.contentContainer.listen(function(e) {
          ui.click.touchpop();
          e.stopPropagation();
        });
        for (var i = 0; i < modeorder.length; i++) {
          if (node._banning == "online") {
            if (!lib.mode[modeorder[i]].connect) {
              continue;
            }
            if (!lib.config["connect_" + modeorder[i] + "_banned"]) {
              lib.config["connect_" + modeorder[i] + "_banned"] = [];
            }
          } else if (modeorder[i] == "connect" || modeorder[i] == "brawl") {
            continue;
          }
          if (lib.config.all.mode.includes(modeorder[i])) {
            list.push(modeorder[i]);
          }
        }
        var page = ui.create.div(".menu-buttons.configpopped", uiintro.content);
        var banall = false;
        for (var i = 0; i < list.length; i++) {
          var cfg = ui.create.div(".config", lib.translate[list[i]] + "模式", page);
          cfg.classList.add("toggle");
          if (node._banning == "offline") {
            cfg.bannedname = list[i] + "_banned";
          } else {
            cfg.bannedname = "connect_" + list[i] + "_banned";
          }
          cfg.listen(clickBanned);
          ui.create.div(ui.create.div(cfg));
          var banned = lib.config[cfg.bannedname] || [];
          if (!banned.includes(character)) {
            cfg.classList.add("on");
            banall = true;
          }
        }
        if (node._banning == "offline") {
          var cfg = ui.create.div(".config", "随机选将可用", page);
          cfg.classList.add("toggle");
          cfg.listen(function() {
            this.classList.toggle("on");
            if (this.classList.contains("on")) {
              lib.config.forbidai_user.remove(character);
            } else {
              lib.config.forbidai_user.add(character);
            }
            game.saveConfig("forbidai_user", lib.config.forbidai_user);
          });
          ui.create.div(ui.create.div(cfg));
          if (!lib.config.forbidai_user.includes(character)) {
            cfg.classList.add("on");
          }
        }
        ui.create.div(".menubutton.pointerdiv", banall ? "全部禁用" : "全部启用", uiintro.content, function() {
          if (this.innerHTML == "全部禁用") {
            for (var i2 = 0; i2 < page.childElementCount; i2++) {
              if (page.childNodes[i2].bannedname && page.childNodes[i2].classList.contains("on")) {
                clickBanned.call(page.childNodes[i2]);
              }
            }
            this.innerHTML = "全部启用";
          } else {
            for (var i2 = 0; i2 < page.childElementCount; i2++) {
              if (page.childNodes[i2].bannedname && !page.childNodes[i2].classList.contains("on")) {
                clickBanned.call(page.childNodes[i2]);
              }
            }
            this.innerHTML = "全部禁用";
          }
        }).style.marginTop = "-10px";
        ui.create.div(".placeholder.slim", uiintro.content);
      } else {
        var skills = get.character(character, 3);
        for (i = 0; i < skills.length; i++) {
          if (lib.translate[skills[i] + "_info"]) {
            if (lib.translate[skills[i] + "_ab"]) {
              translation = lib.translate[skills[i] + "_ab"];
            } else {
              translation = get.translation(skills[i]);
              if (!lib.skill[skills[i]].nobracket) {
                translation = `【${translation.slice(0, 2)}】`;
              }
            }
            uiintro.add('<div><div class="skill">' + translation + "</div><div>" + get.skillInfoTranslation(skills[i], null, false) + "</div></div>");
            if (lib.translate[skills[i] + "_append"]) {
              uiintro._place_text = uiintro.add('<div class="text">' + lib.translate[skills[i] + "_append"] + "</div>");
            }
          }
        }
        var modepack = lib.characterPack["mode_" + get.mode()];
        if (lib.config.show_favourite && lib.character[node.link] && (!modepack || !modepack[node.link]) && (!simple || get.is.phoneLayout())) {
          var addFavourite = ui.create.div(".text.center.pointerdiv");
          addFavourite.link = node.link;
          addFavourite.style.marginBottom = "15px";
          addFavourite.style.marginRight = "15px";
          if (lib.config.favouriteCharacter.includes(node.link)) {
            addFavourite.innerHTML = "移除收藏";
          } else {
            addFavourite.innerHTML = "添加收藏";
          }
          addFavourite.listen(ui.click.favouriteCharacter);
          uiintro.add(addFavourite);
        } else {
          uiintro.add(ui.create.div(".placeholder.slim"));
        }
        if (!simple || get.is.phoneLayout()) {
          let viewInfo = ui.create.div(".text.center.pointerdiv");
          viewInfo.link = node.link;
          viewInfo.innerHTML = "查看资料";
          viewInfo.style.marginBottom = "15px";
          viewInfo.listen(function() {
            return ui.click.charactercard(this.link, node);
          });
          uiintro.add(viewInfo);
        }
        if ((lib.config.change_skin || lib.skin) && (!simple || get.is.phoneLayout())) {
          const nameskin = node.link;
          if (nameskin) {
            createButtons(nameskin, (src) => {
              if (src === "origin") node.setBackground(nameskin, "character");
              else node.style.backgroundImage = `url('${src}')`;
            });
          }
        }
      }
    } else if (node.classList.contains("equips") && ui.arena.classList.contains("selecting")) {
      (function() {
        uiintro.add("选择装备");
        uiintro.addSmall(
          Array.from(node.childNodes).filter((node2) => !node2.classList.contains("emptyequip") && !node2.classList.contains("feichu")),
          true
        );
        uiintro.clickintro = true;
        ui.control.hide();
        uiintro._onclose = function() {
          ui.control.show();
        };
        var confirmbutton;
        for (var i2 = 0; i2 < uiintro.buttons.length; i2++) {
          var button = uiintro.buttons[i2];
          button.classList.add("pointerdiv");
          if (button.link.classList.contains("selected")) {
            button.classList.add("selected");
          }
          button.listen(function(e) {
            ui.click.card.call(this.link, "popequip");
            ui.click.window.call(ui.window, e);
            if (this.link.classList.contains("selected")) {
              this.classList.add("selected");
            } else {
              this.classList.remove("selected");
            }
            if (ui.confirm && ui.confirm.str && ui.confirm.str.includes("o")) {
              confirmbutton.classList.remove("disabled");
            } else {
              confirmbutton.classList.add("disabled");
            }
          });
        }
        var buttoncontainer = uiintro.add(ui.create.div());
        buttoncontainer.style.display = "block";
        confirmbutton = ui.create.div(
          ".menubutton.large.pointerdiv",
          "确定",
          function() {
            if (ui.confirm && ui.confirm.str && ui.confirm.str.includes("o")) {
              uiintro._clickintro();
              ui.click.ok(ui.confirm.firstChild);
            }
          },
          buttoncontainer
        );
        confirmbutton.style.position = "relative";
        setTimeout(function() {
          if (ui.confirm && ui.confirm.str && ui.confirm.str.includes("o")) {
            confirmbutton.classList.remove("disabled");
          } else {
            confirmbutton.classList.add("disabled");
          }
        }, 300);
      })();
    } else if (node.classList.contains("identity") && node.dataset.career) {
      var career = node.dataset.career;
      uiintro.add(get.translation(career));
      uiintro.add('<div class="text center" style="padding-bottom:5px">' + lib.translate["_" + career + "_skill_info"] + "</div>");
    } else if (node.classList.contains("skillbar")) {
      if (node == ui.friendBar) {
        uiintro.add("友方怒气值");
        uiintro.add('<div class="text center" style="padding-bottom:5px">' + _status.friendRage + "/100</div>");
      } else if (node == ui.enemyBar) {
        uiintro.add("敌方怒气值");
        uiintro.add('<div class="text center" style="padding-bottom:5px">' + _status.enemyRage + "/100</div>");
      }
    } else if (node.parentNode == ui.historybar) {
      if (node.dead) {
        if (!node.source || node.source == node.player) {
          uiintro.add('<div class="text center">' + get.translation(node.player) + "阵亡</div>");
          uiintro.addSmall([node.player]);
        } else {
          uiintro.add('<div class="text center">' + get.translation(node.player) + "被" + get.translation(node.source) + "杀害</div>");
          uiintro.addSmall([node.source]);
        }
      }
      if (node.skill) {
        uiintro.add('<div class="text center">' + get.translation(node.skill) + "</div>");
        uiintro._place_text = uiintro.add('<div class="text" style="display:inline">' + get.translation(node.skill, "info") + "</div>");
      }
      if (node.targets && get.itemtype(node.targets) == "players") {
        uiintro.add('<div class="text center">目标</div>');
        uiintro.addSmall(node.targets);
      }
      if (node.players && node.players.length > 1) {
        uiintro.add('<div class="text center">使用者</div>');
        uiintro.addSmall(node.players);
      }
      if (node.cards && node.cards.length) {
        uiintro.add('<div class="text center">卡牌</div>');
        uiintro.addSmall(node.cards);
      }
      for (var i = 0; i < node.added.length; i++) {
        uiintro.add(node.added[i]);
      }
      if (node.added.length) {
        uiintro.add(ui.create.div(".placeholder.slim"));
      }
      if (uiintro.content.firstChild) {
        uiintro.content.firstChild.style.paddingTop = "3px";
      }
    } else if (node.classList.contains("nodeintro")) {
      if (node.nodeTitle) {
        uiintro.add(node.nodeTitle);
      }
      uiintro._place_text = uiintro.add('<div class="text">' + node.nodeContent + "</div>");
    }
    if (lib.config.touchscreen) {
      lib.setScroll(uiintro.contentContainer);
    }
    return uiintro;
  }
  linkintro(dialog, content, player) {
    dialog.content.firstChild.remove();
    dialog.add('<div class="text center">已横置</div>');
    var list = [];
    for (var i = 0; i < game.players.length; i++) {
      if (game.players[i].isLinked() && game.players[i].name && !game.players[i].name.startsWith("unknown")) {
        list.push(game.players[i]);
      }
    }
    if (list.length) {
      dialog.add(list, true, true);
    }
  }
  /**
   *
   * 弹出特殊名词的解释窗口
   * @param {string | Function} info 对应解释在lib.poptip的值
   * @param {string} poptip 此名词的对应id
   * @param {PointerEvent|TouchEvent} event 点击事件
   */
  poptipIntro(info, poptip, event) {
    const uiintro = ui.create.dialog("hidden", "notouchscroll");
    uiintro.style.zIndex = "21";
    uiintro.setAttribute("id", "poptip");
    if (typeof info == "string") {
      uiintro._place_text = uiintro.add(`<div class = "text">${info}</div>`);
    } else {
      info(uiintro, poptip);
    }
    uiintro.classList.add("popped");
    uiintro.classList.add("static");
    ui.window.appendChild(uiintro);
    if (lib.config.touchscreen) {
      lib.setScroll(uiintro.contentContainer);
    }
    lib.placePoppedDialog(uiintro, event);
    const layer = ui.create.div(".poplayer", ui.window);
    _status.poptip = [uiintro, layer];
    const clicklayer = function(e) {
      uiintro.delete();
      this.remove();
      delete _status.poptip;
      if (e?.stopPropagation) {
        e.stopPropagation();
      }
      if (uiintro._onclose) {
        uiintro._onclose();
      }
    };
    layer.addEventListener(lib.config.touchscreen ? "touchend" : "click", clicklayer);
    const clickintro = function(e) {
      layer.remove();
      this.delete();
      if (uiintro._onclose) {
        uiintro._onclose();
      }
    };
    if (uiintro.clickintro) {
      uiintro.listen(function() {
        _status.clicked = true;
      });
      uiintro._clickintro = clicklayer;
    } else if (!lib.config.touchscreen) {
      uiintro.addEventListener("mouseleave", clickintro);
      uiintro.addEventListener("click", clickintro);
    } else if (uiintro.touchclose) {
      uiintro.listen(clickintro);
    }
    uiintro._close = clicklayer;
    const adjust = function() {
      const margin = 8;
      uiintro.style.maxHeight = "none";
      uiintro.style.overflowY = "";
      if (uiintro._poptipOriginalTransform === void 0) {
        uiintro._poptipOriginalTransform = uiintro.style.transform || "";
      }
      const rect = uiintro.getBoundingClientRect();
      const top = rect.top;
      const naturalHeight = uiintro.scrollHeight;
      const winH = window.innerHeight;
      const availableBelow = winH - top - margin;
      const allowedFull = winH - margin * 2;
      if (naturalHeight <= availableBelow) {
        uiintro.style.transform = uiintro._poptipOriginalTransform || "";
        uiintro.style.maxHeight = "none";
        uiintro.style.overflowY = "";
        uiintro._poptipTranslate = 0;
        return;
      }
      const desiredTop = Math.max(margin, Math.min(top, winH - margin - naturalHeight));
      const lift = top - desiredTop;
      const baseTransform = uiintro._poptipOriginalTransform || "";
      uiintro._poptipTranslate = lift;
      uiintro.style.transform = baseTransform + ` translateY(${-lift}px)`;
      if (naturalHeight > allowedFull) {
        uiintro.style.maxHeight = allowedFull + "px";
        uiintro.style.overflowY = "auto";
      } else {
        uiintro.style.maxHeight = "none";
        uiintro.style.overflowY = "";
      }
    };
    if (uiintro._poptipAdjust) {
      window.removeEventListener("resize", uiintro._poptipAdjust);
      if (uiintro._poptipObserver) {
        uiintro._poptipObserver.disconnect();
      }
      if (uiintro._poptipRemoveObserver) {
        uiintro._poptipRemoveObserver.disconnect();
      }
    }
    uiintro._poptipAdjust = adjust;
    window.addEventListener("resize", adjust);
    const mo = new MutationObserver(adjust);
    mo.observe(uiintro, { childList: true, subtree: true, characterData: true });
    uiintro._poptipObserver = mo;
    const removeObserver = new MutationObserver((mutations) => {
      for (const m2 of mutations) {
        for (const node of m2.removedNodes) {
          if (node === uiintro) {
            window.removeEventListener("resize", adjust);
            mo.disconnect();
            removeObserver.disconnect();
            return;
          }
        }
      }
    });
    removeObserver.observe(document.body, { childList: true, subtree: true });
    uiintro._poptipRemoveObserver = removeObserver;
    requestAnimationFrame(adjust);
    return uiintro;
  }
  groups() {
    return ["wei", "shu", "wu", "qun", "jin", "western", "key"];
  }
  selectGroup(name, type) {
    if (get.itemtype(name) == "player") {
      name = name.name || name.name1;
    }
    const info = get.character(name);
    if (info.skills?.length) {
      const groups = [];
      for (const skill of info.skills) {
        const skillInfo = get.info(skill);
        if (typeof skillInfo.initGroup === "string") {
          groups.add(skillInfo.initGroup);
        }
      }
      if (groups.length) {
        if (type === true) {
          return "double";
        }
        return groups;
      }
    }
    if (Array.isArray(info.doubleGroup) && info.doubleGroup.length) {
      if (type === true) {
        return "double";
      }
      return info.doubleGroup.slice(0);
    }
    if (lib.selectGroup.includes(info.group) && get.config("choose_group") && !info.hasHiddenSkill) {
      if (type === true) {
        return "kami";
      }
      return lib.group.filter((group) => !lib.selectGroup.includes(group));
    }
    if (type === true) {
      return "default";
    }
    return [info.group];
  }
  types() {
    var types = [];
    for (var i in lib.card) {
      if (lib.card[i].mode && lib.card[i].mode.includes(lib.config.mode) == false) {
        continue;
      }
      if (lib.card[i].forbid && lib.card[i].forbid.includes(lib.config.mode)) {
        continue;
      }
      if (lib.card[i].type) {
        if (lib.card[i].type == "delay") {
          types.add("trick");
        } else {
          types.add(lib.card[i].type);
        }
      }
    }
    return types;
  }
  links(buttons) {
    var links = [];
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].link != void 0) {
        links.push(buttons[i].link);
      }
    }
    return links;
  }
  threaten(target, player, hp) {
    var threaten = 1;
    var skills = target.getSkills();
    if (!player && player !== false) {
      player = _status.event.player;
    }
    for (var i = 0; i < skills.length; i++) {
      var info = get.info(skills[i]);
      if (info && info.ai && info.ai.threaten) {
        if (typeof info.ai.threaten == "function" && player) {
          var tmp = info.ai.threaten(player, target);
          if (typeof tmp == "number") {
            threaten *= tmp;
          }
        } else if (typeof info.ai.threaten == "number") {
          threaten *= info.ai.threaten;
        }
      }
    }
    if (hp) {
      switch (target.hp) {
        case 0:
          threaten *= 1.5;
          break;
        case 1:
          threaten *= 1.2;
          break;
      }
      switch (target.countCards("h")) {
        case 0:
          threaten *= 1.5;
          break;
        case 1:
          threaten *= 1.2;
          break;
      }
    }
    return threaten;
  }
  condition(player) {
    var num = player.hp;
    if (num > 4) {
      num = 4 + Math.sqrt(num - 4);
    } else {
      if (player.isHealthy()) {
        if (player.hp == 3) {
          num += 0.5;
        } else if (player.hp < 3) {
          num++;
        }
      }
    }
    num += player.countCards("h") / 2;
    var es = player.getCards("e");
    for (var i = 0; i < es.length; i++) {
      var val = get.equipValueNumber(es[i]);
      if (val >= 7) {
        num += 0.8;
      }
      if (val >= 5) {
        num += 0.5;
      }
      if (val >= 3) {
        num += 0.2;
      }
    }
    return num;
  }
  attitude(from, to) {
    if (!from || !to) {
      return 0;
    }
    // 修210（用户口径）：局外公共刻度的取数不依赖某个真实反贼玩家，按当前公开身份自己给刻度（见 smartPubAtt210）。
    if (get._smartPubScale210 === true) {
      return get.smartPubAtt210(from, to);
    }
    from = from._trueMe || from;
    arguments[0] = from;
    var att = CacheContext.requireCacheContext().get.rawAttitude.apply(this, arguments);
    if (from.isMad()) {
      att = -att;
    }
    if (to.isMad() && att > 0) {
      if (to.identity == "zhu") {
        att = 1;
      } else {
        att = 0;
      }
    }
    if (!_status.tempnofake) {
      _status.tempnofake = true;
      if (from.ai.modAttitudeFrom) {
        att = from.ai.modAttitudeFrom(from, to, att);
      }
      if (to.ai.modAttitudeTo) {
        att = to.ai.modAttitudeTo(from, to, att);
      }
      delete _status.tempnofake;
    }
    if (get.smartAttitudeAdjust) {
      const smartBase = att;
      att = get.smartAttitudeAdjust(from, to, att);
      if (att !== smartBase && get.smartLogAttitude) get.smartLogAttitude(from, to, smartBase, att);
    }
    return att;
  }
  sgnAttitude() {
    return get.sgn(get.attitude.apply(this, arguments));
  }
  useful_raw(card, player) {
    if (get.position(card) == "j") {
      return -1;
    }
    if (get.position(card) == "e") {
      return get.equipValue(card);
    }
    if (card._modUseful) {
      return card._modUseful();
    }
    var i = 0;
    if (!player) {
      player = _status.event.player;
    }
    if (player) {
      if (_status.event.useCache) {
        i = game.callFuncUseStepCache(
          "player.getCardsInUseful",
          function(player2, position, cardname) {
            return player2.getCards(position, cardname);
          },
          [player, "h", card.name]
        ).indexOf(card);
      } else {
        i = player.getCards("h", card.name).indexOf(card);
      }
      if (i < 0) {
        i = 0;
      }
    }
    var aii = get.info(card).ai;
    var useful;
    if (aii && aii.useful) {
      useful = aii.useful;
    } else if (aii && aii.basic) {
      useful = aii.basic.useful;
    }
    var result;
    if (useful == void 0) {
      result = -1;
    } else if (typeof useful == "function") {
      result = useful(card, i);
    } else if (typeof useful == "number") {
      result = useful;
    } else if (i < useful.length) {
      result = useful[i];
    } else {
      result = useful[useful.length - 1];
    }
    if (typeof result === "number") {
      result += get.smartKeepBonus(card, player);
    }
    result = game.checkMod(player, card, result, "aiUseful", player);
    return result;
  }
  useful(card, player) {
    if (_status.event.useCache) {
      return game.callFuncUseStepCache("get.useful_raw", get.useful_raw, [card, player]);
    }
    return get.useful_raw(card, player);
  }
  unuseful(card) {
    // 修94：不满血的时候，桃不能当弃牌扔掉——宁可出牌阶段吃掉。
    // 3.0.32 日志 16:49：甄宓(忠) 残血，桃留着没吃，弃牌阶段按"最没用"排序把桃扔了，白掉 1 血 + 1 张手牌上限。
    let u = -get.useful(card);
    try {
      const p = _status.event && _status.event.player;
      if (card && card.name === "tao" && p && p.isDamaged && p.isDamaged() && u > -3) u = -3;
      // 修192：1血受伤时把桃在弃牌排序里压到最低，避免弃牌阶段“弃桃留酒/杀”。
      // 只改 get.unuseful（弃牌/弃牌代价排序），不动 get.useful，避免波及其他技能对桃的估值。
      if (card && card.name === "tao" && p && p.hp <= 1 && p.isDamaged && p.isDamaged()) {
        u = Math.min(u, -100);
      }
    } catch (e) {
    }
    return u;
  }
  unuseful2(card) {
    return 10 - get.useful(card);
  }
  unuseful3(card) {
    if (card.name == "du") {
      return 20;
    }
    return 10 - get.useful(card);
  }
  value(card, player, method) {
    var result = 0;
    var value;
    if (Array.isArray(card)) {
      if (!card.length) {
        return 0;
      }
      value = 0;
      for (var i = 0; i < card.length; i++) {
        value += get.value(card[i], player, method);
      }
      return value / Math.sqrt(card.length);
    }
    if (card._modValue) {
      return card._modValue(player, method);
    }
    var aii = get.info(card).ai;
    if (aii && aii.value) {
      value = aii.value;
    } else if (aii && aii.basic) {
      value = aii.basic.value;
    }
    if (player == void 0 || get.itemtype(player) != "player") {
      player = _status.event.player;
    }
    var geti = function() {
      return player.getCardIndex("hs", card.name, card, 5);
    };
    if (typeof value == "function") {
      result = value(card, player, geti(), method);
    }
    if (typeof value == "number") {
      result = value;
    }
    if (Array.isArray(value)) {
      if (method == "raw") {
        result = value[0];
      }
      var num = geti();
      if (num < value.length) {
        result = value[Math.max(0, num)];
      } else {
        result = value[value.length - 1];
      }
    }
    result = game.checkMod(player, card, result, "aiValue", player);
    return result;
  }
  /**
   * 修206：换上这把武器后攻击范围变大、手里有【杀】，并且
   *   “现在射程内没有任何 态度≤-0.5 且杀收益>0 的敌人（也就是本回合杀本来出不去）”
   *   “换上后射程内多了这样的敌人”
   * 时，返回这些新够到敌人的总收益（否则 0）。现有武器已经够得着敌人时不插手，交回原静态 equipValue 比较
   * （避免连弩能连杀近身敌人时被一把长武器换掉）。
   */
  smartWeaponRangeGain206(player, card) {
    if (lib.smartAI === false || !player || !card || typeof card !== "object" || !game || !game.players) return 0;
    try {
      if (typeof _status !== "undefined" && _status.currentPhase && _status.currentPhase !== player) return 0;
      const info = get.info(card, false);
      if (!info || info.type !== "equip") return 0;
      let sub = info.subtype;
      try {
        sub = get.subtype(card, player) || sub;
      } catch (e206s) {
      }
      if (sub !== "equip1") return 0;
      if (typeof player.getAttackRange !== "function" || typeof player.getEquipRange !== "function") return 0;
      if (!player.countCards("h", (c) => c && c.name === "sha")) return 0;
      const curR = player.getAttackRange();
      const newR = curR - player.getEquipRange() + player.getEquipRange([card]);
      if (!(newR > curR) || !isFinite(newR)) return 0;
      let curHits = 0, gain = 0;
      const oldQuiet = _status.smartLogQuiet;
      _status.smartLogQuiet = true;
      try {
        for (const p of game.players) {
          if (!p || p === player) continue;
          if (typeof p.isAlive === "function" && !p.isAlive()) continue;
          let d = 99;
          try {
            d = get.distance(player, p);
          } catch (e206d) {
            continue;
          }
          if (d > newR) continue;
          let foe = false;
          try {
            foe = get.attitude(player, p) <= -0.5;
          } catch (e206f) {
            foe = false;
          }
          if (!foe) continue;
          let eff = 0;
          try {
            eff = get.effect(p, { name: "sha" }, player, player);
          } catch (e206e) {
            eff = 0;
          }
          if (!(eff > 0)) continue;
          if (d <= curR) {
            curHits++;
            continue;
          }
          gain += eff;
        }
      } finally {
        _status.smartLogQuiet = oldQuiet;
      }
      if (curHits > 0) return 0;
      return gain;
    } catch (e206) {
      return 0;
    }
  }
  equipResult(player, target, name) {
    let card = name;
    if (typeof name === "string") {
      card = { name };
    } else {
      const itemtype = get.itemtype(card);
      if (itemtype !== "card" && itemtype !== "vcard") {
        card = get.card();
      }
    }
    let value1 = get.equipValue(card, target), value2 = 0;
    // 修206：换武器还看「换上后手里的杀能不能真的够到敌人」，够得到正收益目标就不再判亏
    let gain206 = 0;
    try {
      gain206 = get.smartWeaponRangeGain206(target, card);
    } catch (e206r) {
      gain206 = 0;
    }
    if (!target.canEquip(card)) {
      if (!target.canEquip(card, true)) {
        return 0;
      }
      let current = target.getVEquip(card);
      if (current && current != card) {
        value2 = get.equipValue(current, target);
        if (value2 > 0 && !target.needsToDiscard() && !get.tag(card, "valueswap")) {
          if (gain206 <= 0) return 0;
        }
      }
    }
    let res206 = Math.max(0, value1 - value2) / 5;
    if (gain206 > 0) res206 = Math.max(res206, Math.min(6, 0.8 + gain206 / 8));
    return res206;
  }
  equipValue(card, player) {
    player = player ?? get.owner(card) ?? get.player();
    if (get.itemtype(card) === "card") {
      card = player.getVCards("e").find((vcard) => vcard.cards?.includes(card)) ?? card;
    }
    var info = get.info(card, false);
    if (!info.ai) {
      return 0;
    }
    var value = info.ai.equipValue;
    if (value == void 0) {
      if (info.ai.basic && info.ai.basic.equipValue != void 0) {
        value = info.ai.basic.equipValue;
      } else {
        return 0;
      }
    }
    if (typeof value == "number") {
      return value;
    }
    if (typeof value == "function") {
      return value(card, player, null, "raw2");
    }
    return 0;
  }
  equipValueNumber(card) {
    var info = get.info(card);
    if (info.ai) {
      if (typeof info.ai.equipValue == "number") {
        return info.ai.equipValue;
      }
      if (info.ai.basic && typeof info.ai.basic.equipValue == "number") {
        return info.ai.basic.equipValue;
      }
    }
    return 0;
  }
  disvalue(card, player) {
    return -get.value(card, player);
  }
  disvalue2(card, player) {
    return -get.value(card, player, "raw");
  }
  skillthreaten(skill, player, target) {
    if (!lib.skill[skill]) {
      return 1;
    }
    if (!lib.skill[skill].ai) {
      return 1;
    }
    var threaten = lib.skill[skill].ai.threaten;
    if (typeof threaten == "number") {
      return threaten;
    }
    if (typeof threaten == "function") {
      player = player || _status.event.player;
      target = target || player;
      return threaten(player, target);
    }
    return 1;
  }
  cacheOrder(item) {
    let cache = CacheContext.requireCacheContext();
    return cache.get.order(item);
  }
  /**
   * @returns { number }
   */
  /**
   * 明牌记忆：记录所有"公开出现过"的牌，并归到它当时所属的玩家。
   * 数据来源：showCards（火攻等展示）、公开获得（gain 的 visible/give/gain2）、五谷丰登的公开拿牌。
   * 只在查询时用"牌是否还在该玩家手里"做清理，避免牌被打出后残留。
   */
  smartMemory = /* @__PURE__ */ new WeakMap();
  smartRemember(player, cards, kind) {
    if (lib.smartAI === false || !player || !cards) return;
    if (get.itemtype(cards) === "card") cards = [cards];
    if (get.itemtype(cards) !== "cards" || !cards.length) return;
    let rec = get.smartMemory.get(player);
    if (!rec) {
      rec = [];
      get.smartMemory.set(player, rec);
    }
    for (const card of cards) {
      if (typeof card !== "object" || !card.name) continue;
      if (rec.some((r) => r.card === card)) continue;
      rec.push({ card, kind, turn: _status.turn ?? 0 });
    }
    if (rec.length > 40) rec.splice(0, rec.length - 40);
  }
  /**
   * 返回该玩家"目前仍握在手里且已被公开过"的牌。
   */
  smartKnownCards(player, viewer) {
    if (lib.smartAI === false || !game || !game.players || !player || typeof player.getCards !== "function") return [];
    get.smartCountUse("knownQuery");
    let hand;
    try {
      hand = player.getCards("h");
    } catch (e) {
      return [];
    }
    if (!Array.isArray(hand)) return [];
    const rec = [];
    const addRec = (card, kind) => {
      if (!card || rec.some((r) => r.card === card)) return;
      rec.push({ card, kind });
    };
    try {
      if (viewer && typeof player.getKnownCards === "function") {
        for (const card of player.getKnownCards(viewer)) addRec(card, "viewer");
      }
    } catch (e) {
    }
    for (const item of get.smartMemory.get(player) || []) addRec(item && item.card, item && item.kind);
    try {
      const history = player.getHistory("gain") || [];
      for (const evt of history) {
        if (!evt || !evt.visible) continue;
        const cards = get.itemtype(evt.cards) === "card" ? [evt.cards] : evt.cards;
        if (get.itemtype(cards) !== "cards") continue;
        for (const card of cards) if (!rec.some((r) => r.card === card)) rec.push({ card, kind: "gain" });
      }
    } catch (e) {
    }
    const result = [];
    const alive = [];
    for (const item of rec) {
      const card = item && item.card;
      if (!card) continue;
      alive.push(item);
      if (hand.includes(card)) result.push(card);
    }
    if (result.length) get.smartCountUse("knownHit");
    return result;
  }
  /**
   * 明牌统计：牌名/花色分布、已知张数占总手牌比例。
   */
  smartKnownInfo(player, viewer) {
    const empty = { cards: [], count: 0, size: 0, names: {}, suits: {}, cover: 0 };
    if (lib.smartAI === false || !player || typeof player.countCards !== "function") return empty;
    const cards = get.smartKnownCards(player, viewer);
    if (!cards.length) {
      let size2 = 0;
      try {
        size2 = player.countCards("h");
      } catch (e) {
      }
      return { cards: [], count: 0, size: size2, names: {}, suits: {}, cover: 0 };
    }
    const names = {};
    const suits = {};
    for (const card of cards) {
      if (!card) continue;
      if (card.name) names[card.name] = (names[card.name] || 0) + 1;
      const suit = get.suit(card);
      if (suit) suits[suit] = (suits[suit] || 0) + 1;
    }
    let size = cards.length;
    try {
      size = Math.max(cards.length, player.countCards("h"));
    } catch (e) {
    }
    return { cards, count: cards.length, size, names, suits, cover: size ? cards.length / size : 0 };
  }
  /** 修171：公开可见的明牌杀数量；只认其他玩家可见的杀，暗手牌不算。 */
  smartPublicKnownSha(player) {
    if (lib.smartAI === false || !player || !game || !game.players) return 0;
    try {
      let viewer = game.me && game.me !== player ? game.me : null;
      if (!viewer) {
        for (const p of game.players) {
          if (p && p !== player) { viewer = p; break; }
        }
      }
      if (!viewer) return 0;
      const cards = get.smartKnownCards(player, viewer) || [];
      let n = 0;
      for (const card of cards) {
        if (!card) continue;
        let nm = "";
        try { nm = get.name(card, player) || card.name || ""; } catch (e1) { nm = card.name || ""; }
        if (nm === "sha" || nm === "huosha" || nm === "leisha" || nm === "bingsha") n++;
      }
      return n;
    } catch (e) {
      return 0;
    }
  }
  /**
   * 修17：估计"target 手里至少有一张 name"的概率（0~1）。
   * 已公开的牌直接算确定；没公开的牌按牌堆里该牌的密度估，并考虑"手牌已被看透一大半"的情况。
   * 用途：所有"猜对方有没有闪/杀/桃"的技能都走这里，不再用 countCards("h","shan") 硬猜。
   */
  /** 修19：记牌调用计数（按当前事件/技能归类），1 小时长跑统计"技能到底有没有用记牌" */
  smartCountUse(kind) {
    try {
      if (typeof _status === "undefined") return;
      const u = _status.smartCardUse || (_status.smartCardUse = { total: 0, odds: 0, estimate: 0, forcedSha: 0, ctx: {} });
      u.total++;
      u[kind] = (u[kind] || 0) + 1;
      let k = "?";
      const GENERIC = ["phase", "chooseToUse", "chooseToRespond", "chooseToDiscard", "chooseToTarget", "game", "damage", "useCard", "gain", "lose", "draw", "discard", "chooseToPlayBeatmap"];
      let ev = _status.event, depth = 0;
      while (ev && depth < 6) {
        const sk = ev.skill, nm = ev.name;
        let cand = "";
        if (typeof sk === "string") cand = sk;
        else if (sk && typeof sk.name === "string") cand = sk.name;
        else if (typeof nm === "string") cand = nm;
        if (cand && GENERIC.indexOf(cand) < 0) {
          k = cand;
          break;
        }
        ev = ev.parent;
        depth++;
      }
      if (k.length > 24) k = k.slice(0, 24);
      u.ctx[k] = (u.ctx[k] || 0) + 1;
    } catch (e) {
    }
  }
  smartIsFoe(viewer, target) {
    if (!viewer || !target) return false;
    try { get.smartBump("smartIsFoe"); } catch (x152) {
    }
    let att = 0;
    try {
      att = get.attitude(viewer, target) || 0;
    } catch (e) {
      att = 0;
    }
    return att <= -0.5;
  }
  smartPublicRoleCount(viewer, role) {
    if (!viewer || !role || !game || !game.players) return 0;
    let n = 0;
    for (const p of game.players) {
      if (!p) continue;
      if (p === viewer) {
        if (p.identity === role) n++;
        continue;
      }
      if (get.smartKnowId(viewer, p) === role) n++;
    }
    return n;
  }
  smartHyperAtLeast(N, K, n) {
    N = Math.floor(N);
    K = Math.floor(K);
    n = Math.floor(n);
    if (N <= 0 || K <= 0 || n <= 0) return 0;
    K = Math.min(K, N);
    n = Math.min(n, N);
    if (N - K < n) return 1;
    let miss = 1;
    for (let i = 0; i < n; i++) miss *= (N - K - i) / (N - i);
    return 1 - miss;
  }
  /**
   * 修54：未知牌池只取"公开知识"——整副牌表（lib.card.list）扣掉明牌与弃牌堆，
   * 不再把任何人的真实手牌算进去。
   * 旧实现把 game.players 的 p.getCards("h") 全塞进池子：它不读"某个人手里有什么"，
   * 但池子里有多少张杀/闪会随真实手牌浮动，等于把"谁手里没杀"这种隐情带回概率估计，
   * 属于软作弊（姜维案后自查发现）。牌表是公开的，弃牌堆是公开的，明牌是公开的。
   */
  smartUnknownPool(viewer) {
    const empty = { total: 0, counts: {} };
    if (lib.smartAI === false) return empty;
    let list = null;
    try {
      list = lib.card && lib.card.list;
    } catch (e) {
      list = null;
    }
    if (!Array.isArray(list)) return empty;
    const counts = {};
    let total = 0;
    const known = [];
    try {
      for (const p of game.players || []) {
        for (const c of get.smartKnownCards(p, viewer) || []) known.push(c && c.name);
      }
    } catch (e) {
    }
    const disc = [];
    try {
      if (typeof ui !== "undefined" && ui.discardPile) {
        for (const c of Array.from(ui.discardPile.childNodes)) disc.push(c && (c.name || (c.viewAs && c.viewAs.name)));
      }
    } catch (e) {
    }
    let histN = 0;
    try {
      histN = (_status.globalHistory || []).length;
    } catch (e) {
      histN = 0;
    }
    const key = list.length + "|" + known.length + "|" + disc.length + "|" + histN + "|" + (get._smartPoolStamp || 0);
    const cache = get._smartPoolCache;
    if (cache && cache.key === key) return cache.val;
    for (const item of list) {
      const nm = item && item[2];
      if (!nm) continue;
      counts[nm] = (counts[nm] || 0) + 1;
      total++;
    }
    const drop = (nm) => {
      if (!nm || !counts[nm]) return;
      counts[nm]--;
      total--;
    };
    for (const nm of known) drop(nm);
    for (const nm of disc) drop(nm);
    const val = { total: Math.max(0, total), counts };
    get._smartPoolCache = { key, val };
    return val;
  }
  smartOddsStore() {
    // 修195：缓存键跟身份引擎版本走，不再借 smartBeliefKey（信念引擎后验）做失效键。
    let key = "";
    try {
      const eng195o = get.smartIdEngine();
      key = ((eng195o && eng195o.ver) || "") + "|" + ((game && game._smartZhuHelpRev) || 0);
    } catch (e195o) {
      key = "";
    }
    let store = get._smartOddsCache;
    if (!store || store.key !== key) {
      store = get._smartOddsCache = { key, map: new Map() };
    }
    return store;
  }
  smartCardOdds(target, name, viewer) {
    if (lib.smartAI === false || !target || !name) return 0;
    if (typeof target.countCards !== "function") return 0;
    let store;
    let ck = "";
    try {
      store = get.smartOddsStore();
      ck = "o|" + (target.playerid || target.name) + "|" + name + "|" + ((viewer || target).playerid || "");
      if (store.map.has(ck)) return store.map.get(ck);
    } catch (e) {
      store = null;
    }
    const value = get.smartCardOddsRaw(target, name, viewer);
    if (store) {
      if (store.map.size > 4000) store.map.clear();
      store.map.set(ck, value);
    }
    return value;
  }
  smartCardOddsRaw(target, name, viewer) {
    if (lib.smartAI === false || !target || !name) return 0;
    if (typeof target.countCards !== "function") return 0;
    get.smartCountUse("odds");
    let known = 0, knownAll = 0, size = 0;
    try {
      const info = get.smartKnownInfo(target, viewer);
      known = info.names && info.names[name] || 0;
      knownAll = info.count || 0;
      size = info.size || 0;
    } catch (e) {
    }
    if (known > 0) return 1;
    try {
      size = Math.max(size, target.countCards("h"));
    } catch (e) {
    }
    if (size <= 0) return 0;
    const unknown = Math.max(0, size - knownAll);
    if (unknown <= 0) return 0;
    const pool = get.smartUnknownPool(viewer || target);
    const poolN = pool.total || 0;
    const poolK = pool.counts && pool.counts[name] || 0;
    if (poolN > 0 && poolK > 0) {
      return Math.min(0.95, get.smartHyperAtLeast(poolN, poolK, unknown));
    }
    const density = {
      sha: 0.16,
      shan: 0.13,
      tao: 0.055,
      jiu: 0.03,
      wuxie: 0.045,
      juedou: 0.02,
      wuzhong: 0.02,
      shunshou: 0.018,
      guohe: 0.018
    };
    const p = density[name] || 0.03;
    if (knownAll >= 2 && unknown <= 1 && known === 0) return 0.05;
    return Math.min(0.95, 1 - Math.pow(1 - p, unknown));
  }
  /**
   * 修17：估计 target 手里 name 的期望张数（已知张数 + 未知牌按密度估）。
   */
  smartCountEstimate(target, name, viewer) {
    if (lib.smartAI === false || !target || !name || typeof target.countCards !== "function") return 0;
    let store;
    let ck = "";
    try {
      store = get.smartOddsStore();
      ck = "e|" + (target.playerid || target.name) + "|" + name + "|" + ((viewer || target).playerid || "");
      if (store.map.has(ck)) return store.map.get(ck);
    } catch (e) {
      store = null;
    }
    const value = get.smartCountEstimateRaw(target, name, viewer);
    if (store) {
      if (store.map.size > 4000) store.map.clear();
      store.map.set(ck, value);
    }
    return value;
  }
  smartCountEstimateRaw(target, name, viewer) {
    if (lib.smartAI === false || !target || !name || typeof target.countCards !== "function") return 0;
    get.smartCountUse("estimate");
    let known = 0, knownAll = 0, size = 0;
    try {
      const info = get.smartKnownInfo(target, viewer);
      known = info.names && info.names[name] || 0;
      knownAll = info.count || 0;
      size = info.size || 0;
    } catch (e) {
    }
    try {
      size = Math.max(size, target.countCards("h"));
    } catch (e) {
    }
    const unknown = Math.max(0, size - knownAll);
    const pool = get.smartUnknownPool(viewer || target);
    if (pool.total > 0) {
      const k = pool.counts && pool.counts[name] || 0;
      return known + unknown * k / pool.total;
    }
    const density = { sha: 0.16, shan: 0.13, tao: 0.055, jiu: 0.03, wuxie: 0.045 };
    return known + unknown * (density[name] || 0.03);
  }
  /**
   * 修17：挑衅 / 引裾 / 止戈 这类"逼对手出杀，否则他掉一张牌"的技能估值。
   * 统一按"对手出杀的概率"和"自己挨这一刀的代价"来算，残血没闪直接否决。
   * @param { object } [opts] { base: 正常收益, noSha: 对手空手/不能出杀时的返回值 }
   */
  smartForcedShaScore(player, target, opts) {
    opts = opts || {};
    const base = typeof opts.base === "number" ? opts.base : 0.9;
    const noSha = typeof opts.noSha === "number" ? opts.noSha : 0;
    if (!player || !target) return noSha;
    get.smartCountUse("forcedSha");
    let h = 0;
    try {
      h = target.countCards("h");
    } catch (e) {
      h = 0;
    }
    if (h <= 0) return noSha;
    if (typeof target.canUse === "function" && !target.canUse("sha", player)) return noSha;
    let knownSha = 0, knownAll = 0;
    try {
      const info = get.smartKnownInfo(target);
      knownSha = info.names && info.names.sha || 0;
      knownAll = info.count || 0;
    } catch (e) {
    }
    let recentSha = 0;
    try {
      const hist = (_status.globalHistory || []).slice(-2);
      for (const r2 of hist) {
        for (const evt of r2 && r2.useCard || []) {
          if (!evt || evt.player !== target) continue;
          if (!evt.card || evt.card.name !== "sha") continue;
          if ((evt.targets || []).indexOf(player) >= 0) recentSha++;
        }
      }
    } catch (e) {
    }
    const unknown = Math.max(0, h - knownAll);
    const pSha = Math.min(0.95, knownSha > 0 ? 1 : 1 - Math.pow(1 - 0.16, unknown) + recentSha * 0.25);
    const shan = player.countCards("h", "shan");
    const hp = player.hp;
    if (shan === 0 && hp <= 1) return opts.dangerLow !== void 0 ? opts.dangerLow : -20;
    if (shan === 0 && hp <= 2) return opts.danger !== void 0 ? opts.danger : -12;
    const cost = shan > 0 ? 0.35 : hp <= 2 ? 2.5 : 1.2;
    let r = base + (h >= 2 ? 0.15 : 0) - pSha * cost;
    if (shan === 0 && pSha >= 0.5) r -= 1.2;
    if (knownAll >= 2 && unknown <= 1 && knownSha === 0 && recentSha === 0) r += 0.6;
    return Math.max(-6, Math.min(1.6, r));
  }
  /**
   * 用明牌信息修正"这张牌打到这个人身上"的收益。
   * 已知对方有闪/杀，强攻价值下降；已知对方手牌几乎全被看透且没有闪，强攻价值上升；残血且已知有桃/酒，斩杀价值下降。
   */
  smartMemoryEffect(target, card, viewer) {
    if (lib.smartAI === false || !target || !viewer || !card || typeof card !== "object" || !card.name) return 0;
    const info = get.smartKnownInfo(target);
    if (!info.count) return 0;
    if (get.attitude(viewer, target) > 0) return 0;
    const dir = 1;
    const name = card.name;
    let x = 0;
    if (name === "sha" || name === "wanjian" || name === "juedou" || name === "nanman" || get.tag(card, "damage")) {
      if (name === "juedou") {
        let mySha = 0;
        try {
          mySha = viewer.countCards("h", "sha") || 0;
        } catch (e) {
          mySha = 0;
        }
        const knownSha = info.names.sha || 0;
        const hidden = Math.max(0, (info.size || 0) - (info.count || 0));
        const estSha = knownSha + hidden * 0.2;
        const edge = mySha - estSha;
        x += Math.max(-1.4, Math.min(1.4, edge * 0.55));
      } else if (name === "nanman") {
        if (info.names.sha) x -= 0.9;
        else if (info.cover >= 0.5) x += 0.8 + info.cover * 0.8;
      } else if (name === "sha" || name === "wanjian") {
        if (info.names.shan) x -= 0.9;
        else if (info.cover >= 0.5) x += 0.8 + info.cover * 0.8;
      } else if (info.cover >= 0.6) {
        x += 0.4;
      }
      if (target.hp <= 2 && (info.names.tao || info.names.jiu)) x -= 0.7;
    } else if (get.tag(card, "recover") && info.names.tao) {
      x -= 0.8;
    } else if (name === "shunshou" || name === "guohe") {
      if (info.cards.some((c) => get.value(c, target) >= 8)) x += 0.6;
    }
    if (!x) return 0;
    const scale = Math.min(1.2, Math.max(0.35, info.cover * 1.2 + 0.2));
    return dir * x * scale;
  }
  /**
   * 集智型武将（使用锦囊就摸一张，例如黄月英【集智】）的锦囊溢价。
   * 原版给决斗的估值在"对方手里大概只有一张牌"时直接返回 0，AI 就当成不值得出；
   * 但对集智武将来说这张锦囊本身就白送一张牌，"用不用"要按多一张牌来算。
   */
  smartTrickDrawBonus(player, card, target) {
    if (lib.smartAI === false || !player || !card || typeof card !== "object" || !card.name) return 0;
    if (target === player || !target) return 0;
    if (typeof player.hasSkill !== "function" || !player.hasSkill("jizhi")) return 0;
    let type = "";
    try {
      type = get.type(card);
    } catch (e) {
      type = "";
    }
    if (type !== "trick") return 0;
    const drawTrick = ["juedou", "huogong", "jiedao", "shunshou", "guohe", "lebu", "bingliang", "qizha", "jinglei", "tiesuo"];
    if (drawTrick.indexOf(card.name) < 0) return 0;
    let att = 0;
    try {
      att = get.attitude(player, target);
    } catch (e) {
      att = 0;
    }
    if (att >= 0) return 0;
    let add = card.name === "juedou" ? 2.6 : 2.2;
    try {
      if (player.hp <= 2) add += 0.4;
    } catch (e) {
    }
    return add;
  }
  /**
   * 调试日志：记录 AI 把人从“友”改成“敌”（或反过来）的时刻，供导出排查。
   * 同一轮内同一对 (from,to) 只保留最后一条，控制体积。
   */
  smartLogAttitude(from, to, base, result) {
    if (typeof _status !== "undefined" && _status.smartLogQuiet) return;
    if (typeof _status === "undefined" || !game) return;
    const dbg = _status.smartDebug || (_status.smartDebug = { items: [], keys: {}, events: [] });
    if (!dbg.items) dbg.items = [];
    if (!dbg.keys) dbg.keys = {};
    if (dbg.items.length >= 6e3) return;
    const round = game.roundNumber || 0;
    const key = `${round}|${from && from.name}|${to && to.name}`;
    let score = 0, helper = 0, sit = 0;
    try {
      score = get.smartTraitorScore(to);
    } catch (e) {
    }
    try {
      helper = get.smartHelperScore(to);
    } catch (e) {
    }
    try {
      sit = get.smartSituation(game.me);
    } catch (e) {
    }
    const item = {
      round,
      from: from && (get.translation(from) || from.name) || "?",
      fromId: from && from.identity || "-",
      to: to && (get.translation(to) || to.name) || "?",
      toId: to && to.identity || "-",
      base: Math.round(base * 100) / 100,
      result: Math.round(result * 100) / 100,
      sit: Math.round(sit * 100) / 100,
      score,
      helper
    };
    const i = dbg.keys[key];
    if (i !== void 0) dbg.items[i] = item;
    else {
      dbg.keys[key] = dbg.items.length;
      dbg.items.push(item);
    }
  }
  /**
   * 调试日志：记录“弃掉好牌”“出牌阶段空过”这类摆烂行为。
   */
  /**
   * 采集无名杀原版“出牌流水”（右键面板 ui.arenalog 的同一份文本）。
   * 由 smartHookLog 包装 game.log 后调用，能拿到系统自己的完整描述。
   */
  smartLogFlow(args) {
    if (typeof _status === "undefined") return;
    try {
      get.smartInitZhuque180();
    } catch (e180l) {
    }
    // 修193a：节命给牌记录依赖技能 content 包装，日志钩子最早在每局启动时调用，这里幂等安装。
    try {
      get.smartInitJieming193();
    } catch (e193l) {
    }
    // 修194a：黄天给闪记录同样依赖技能 content 包装，日志钩子入口幂等安装。
    try {
      get.smartInitHuangtian194();
    } catch (e194l) {
    }
    // 修199：刚烈 AI 弃牌/受伤选择修正（避免先扣血再照样弃两张）。
    try {
      get.smartInitGanglie199();
    } catch (e199l) {
    }
    try {
      get.smartInitLedger217();
    } catch (e217l) {
    }
    // 4.0.0：巧变等「移动场上一张牌」改由 moveCard 结算收尾当场落账（A 把 B 的装备/判定牌移给 C）。
    try {
      get.smartInitMoveCard400();
    } catch (e400l) {
    }
    // 4.0.0：缔盟换牌结算收尾按净得牌方当场落账（鲁肃让谁净得牌，就是鲁肃在帮谁）。
    try {
      get.smartInitDimeng400();
    } catch (e400dl) {
    }
    // 4.0.0：好施/缔盟等可选固定受益技能「能帮却选择不发动」的当场定格反向证据。
    try {
      get.smartInitDecline400();
    } catch (e400cl) {
    }
    const d = _status.smartDebug || (_status.smartDebug = { items: [], events: [] });
    if (!d.flow) d.flow = [];
    let text = "";
    let actor = null;
    let cardName = "";
    for (const v of args || []) {
      if (typeof v === "string") {
        text += v;
      } else if (v && typeof v === "object" && typeof v.identity === "string") {
        if (!actor) actor = v;
        text += get.translation(v) || v.name || "?";
      } else if (v && typeof v === "object" && typeof v.name === "string") {
        if (!cardName) cardName = v.name;
        text += get.translation(v) || v.name;
      } else if (v !== void 0 && v !== null) {
        // 修78：国战双将会把武将牌节点直接塞进 log 参数，String(节点) 就成了“[object HTMLDivElement]”，
        // 整条流水认不出是谁出的牌（255 局里 39 局有这毛病，早于本轮修复，不是新回归）。
        let tt = "";
        try {
          tt = get.translation(v) || "";
        } catch (e) {
          tt = "";
        }
        if (typeof tt === "string" && tt && tt.indexOf("[object ") < 0) text += tt;
        else if (v && v.nodeType === 1) text += String(v.textContent || "").trim();
        else if (typeof v === "object" && typeof v.name === "string") text += v.name;
        else if (typeof v === "string" || typeof v === "number") text += String(v);
      }
    }
    text = text.trim();
    if (!text) return;
    const round = game && game.roundNumber || 0;
    // 修199：给当前回合 history 记录钉上真实轮次，送闪配合按“同一轮黄天给闪”判定，不再依赖 globalHistory.length 与 ri146+1 的脆弱对账。
    try {
      const ghR199 = _status.globalHistory || [];
      const lrR199 = ghR199.length ? ghR199[ghR199.length - 1] : null;
      if (lrR199 && lrR199._smartRoundNo == null) lrR199._smartRoundNo = round;
    } catch (e199r) { }
    d.flow.push({ round, text });
    // 修165：记录每阶段的实际行动者（回合归属）、伤害牌施放时的合法目标快照、以及流离转移。
    try {
      if (game && /的回合开始$/.test(text)) {
        const tn165 = text.replace(/^\[[^\]]*\]\s*/, "").replace(/的回合开始$/, "");
        let tp165 = null;
        for (const q165 of (game.players || []).concat(game.dead || [])) {
          if (!q165) continue;
          let nm165 = "";
          try { nm165 = get.translation(q165) || q165.name || ""; } catch (x165) { nm165 = ""; }
          if (nm165 === tn165 || q165.name === tn165) { tp165 = q165; break; }
        }
        if (tp165) {
          const hKey177 = (_status.globalHistory || []).length;
          const tl165 = game._smartTurnLog || (game._smartTurnLog = {});
          tl165[hKey177] = get.smartIdKey(tp165);
          // 修217阶段5.3：回合开始（谁、对应轮记录下标 h）双写入账；同一 h 只记一条，与 _smartTurnLog 的键数对齐。
          try {
            const kr217t = get.smartIdKey(tp165);
            const led217t = game._smartTurnLedgerRec217 || (game._smartTurnLedgerRec217 = {});
            if (!led217t[hKey177]) {
              const rec217t = get.smartLedgerEntry({ round: round || 0, actor: kr217t, kind: "turnStart", snap: { h: hKey177 } });
              if (rec217t) led217t[hKey177] = rec217t;
            }
          } catch (x217ts) { }
          game._smartTurnCur = get.smartIdKey(tp165);
          game._smartTurnUseSeen = "";
          // 修177/178（用户口径）：记下回合开始这一刻的已知身份快照。
          // 仅当行动者本人身份未定，且忠/反某一方只差 1 人就满额时，
          // 他若恰好是该势力末位就能推出其余未知者全是敌人，本回合针对未知身份者的行为不记。
          try {
            const qmin177 = game._smartTurnQuotaSnap || (game._smartTurnQuotaSnap = {});
            const eng177q = get.smartIdEngine && get.smartIdEngine();
            const plan177q = get.smartIdPlan ? get.smartIdPlan() : null;
            if (eng177q && eng177q.role && plan177q) {
              const known177q = {};
              let zc177q = 0, fc177q = 0, nc177q = 0;
              for (const k177q in eng177q.role) {
                const r177q = eng177q.role[k177q];
                if (r177q === "zhu" || r177q === "zhong" || r177q === "fan" || r177q === "nei") known177q[k177q] = r177q;
                if (r177q === "zhong") zc177q++;
                else if (r177q === "fan") fc177q++;
                else if (r177q === "nei") nc177q++;
              }
              const actorKey177q = get.smartIdKey(tp165);
              const actorUnknown177q = !eng177q.role[actorKey177q];
              // 修179（用户口径）：忠臣一方要加上内奸（一开始内奸装成忠臣），
              // 忠方名额 = 忠臣配额 + 内奸配额，已占 = 已判忠 + 已判内。
              const loyalQuota177q = (plan177q.zhong || 0) + (plan177q.nei || 0);
              const nearQuota177q = (loyalQuota177q > 1 && (zc177q + nc177q) === loyalQuota177q - 1) ||
                (plan177q.fan > 1 && fc177q === plan177q.fan - 1);
              const skip177q = !!(actorUnknown177q && nearQuota177q);
              qmin177[hKey177] = {
                known: known177q, zc: zc177q, fc: fc177q, nc: nc177q,
                pz: plan177q.zhong || 0, pf: plan177q.fan || 0, pn: plan177q.nei || 0,
                actorUnknown: !!actorUnknown177q, skipUnknown: skip177q
              };
              // 修217阶段5.3：回合开始那一刻的身份名额快照（已知身份、忠反内已占与配额、是否“差一人满额”要跳过未定者）
              // 双写入账，同一 h 只记一条。这是“事发定格”的公开信息，后面谁翻牌都不改它。
              try {
                const led217q = game._smartQuotaLedgerRec217 || (game._smartQuotaLedgerRec217 = {});
                if (!led217q[hKey177]) {
                  const rec217q = get.smartLedgerEntry({
                    round: round || 0, actor: actorKey177q, kind: "quotaSnap",
                    snap: {
                      h: hKey177, known: known177q, zc: zc177q, fc: fc177q, nc: nc177q,
                      pz: plan177q.zhong || 0, pf: plan177q.fan || 0, pn: plan177q.nei || 0,
                      actorUnknown: !!actorUnknown177q, skipUnknown: skip177q
                    },
                  });
                  if (rec217q) led217q[hKey177] = rec217q;
                }
              } catch (x217qs) { }
            }
          } catch (x177q) { }
        }
      }
      if (game && text.indexOf("进入了出牌阶段") >= 0) {
        game._smartTurnUseSeen = game._smartTurnCur || "";
      }
      if (actor && cardName && game && text.indexOf("使用了") >= 0) {
        const us165 = game._smartUseSnap || (game._smartUseSnap = []);
        const reach165 = [];
        for (const q165 of game.players || []) {
          if (!q165 || q165 === actor) continue;
          if (typeof q165.isAlive === "function" && !q165.isAlive()) continue;
          let ok165 = false;
          try { ok165 = typeof actor.canUse === "function" && actor.canUse(cardName, q165); } catch (x165) { ok165 = false; }
          if (ok165) reach165.push(get.smartIdKey(q165));
        }
        // 修181：铁索连环按「使用瞬间是否已连环」判断意图（已连＝想帮解锁，未连＝想锁上），不看结算结果。
        const linked165 = {};
        for (const q165 of (game.players || []).concat(game.dead || [])) {
          if (!q165) continue;
          try {
            linked165[get.smartIdKey(q165)] = typeof q165.isLinked === "function" && q165.isLinked() ? 1 : 0;
          } catch (x165l) {
          }
        }
        us165.push({ h: (_status.globalHistory || []).length, r: round, a: get.smartIdKey(actor), card: cardName, reach: reach165, linked: linked165, own: game._smartTurnCur || "", targets: (() => {
          // 修202（同疾改目标）：身份引擎要按出牌声明时的原始目标记账，不能用被同疾/流离等改过后的 targets。
          let tgtSnap165 = null;
          try {
            let cardObj165 = null;
            for (const v165 of args || []) {
              if (v165 && typeof v165 === "object" && typeof v165.name === "string" && typeof v165.identity !== "string") {
                cardObj165 = v165;
                break;
              }
            }
            let ev165 = (typeof _status !== "undefined") ? _status.event : null;
            for (let dep165 = 0; ev165 && dep165 < 12; dep165++) {
              if (ev165.name === "useCard" && ev165.player === actor && Array.isArray(ev165.targets)) {
                if (!cardObj165 || ev165.card === cardObj165 || (ev165.card && ev165.card.name === cardName)) {
                  tgtSnap165 = ev165.targets.filter(Boolean).map((q165) => get.smartIdKey(q165));
                  break;
                }
              }
              if (typeof ev165.getParent === "function") ev165 = ev165.getParent();
              else ev165 = ev165.parent || null;
            }
          } catch (x165t) {
            tgtSnap165 = null;
          }
          if (!tgtSnap165) {
            try {
              const raw165 = text.replace(/<[^>]+>/g, "");
              const mm165 = raw165.match(/^(.+?)对(.+?)使用了/);
              if (mm165) {
                const arr165 = [];
                for (const seg165 of String(mm165[2]).split(/[、,，]/)) {
                  const clean165 = seg165.trim();
                  if (!clean165) continue;
                  if (clean165 === "#b自己" || clean165 === "自己") {
                    arr165.push(get.smartIdKey(actor));
                    continue;
                  }
                  let found165 = null;
                  for (const q165 of (game.players || []).concat(game.dead || [])) {
                    if (!q165) continue;
                    let tr165 = "";
                    try { tr165 = String(get.translation(q165) || "").replace(/<[^>]+>/g, "").trim(); } catch (x165n) { tr165 = ""; }
                    if (tr165 === clean165 || q165.name === clean165) {
                      found165 = q165;
                      break;
                    }
                  }
                  if (found165) arr165.push(get.smartIdKey(found165));
                }
                if (arr165.length) tgtSnap165 = arr165;
              }
            } catch (x165p) {
              tgtSnap165 = null;
            }
          }
          return tgtSnap165 || [];
        })(),
        // 修214：借刀杀人的「被杀目标 C」是 complexTarget 的 addedTarget，不在 targets 里，单独拍一份，
        // 供用出去的借刀按 C（C 已定按想杀 C、C 未定按想抢被借刀人 B 武器）定方向。
        added: (() => {
          try {
            let ev214 = (typeof _status !== "undefined") ? _status.event : null;
            for (let dep214 = 0; ev214 && dep214 < 12; dep214++) {
              if (ev214.name === "useCard" && ev214.player === actor && ev214.card && ev214.card.name === cardName) {
                const arr214 = [];
                if (ev214.addedTarget) arr214.push(get.smartIdKey(ev214.addedTarget));
                if (Array.isArray(ev214.addedTargets)) for (const q214 of ev214.addedTargets) if (q214) arr214.push(get.smartIdKey(q214));
                if (arr214.length) return arr214;
                break;
              }
              if (typeof ev214.getParent === "function") ev214 = ev214.getParent();
              else ev214 = ev214.parent || null;
            }
            const raw214 = text.replace(/<[^>]+>/g, "").replace(/#b/g, "");
            const mm214 = raw214.match(/指向(.+?)[）)]/);
            if (mm214) {
              const arr214 = [];
              for (const seg214 of String(mm214[1]).split(/[、,，]/)) {
                const nm214 = seg214.trim();
                if (!nm214) continue;
                for (const q214 of (game.players || []).concat(game.dead || [])) {
                  if (!q214) continue;
                  let tr214 = "";
                  try { tr214 = String(get.translation(q214) || "").replace(/<[^>]+>/g, "").trim(); } catch (x214n) { tr214 = ""; }
                  if (tr214 === nm214 || q214.name === nm214) { arr214.push(get.smartIdKey(q214)); break; }
                }
              }
              if (arr214.length) return arr214;
            }
          } catch (x214a) { }
          return [];
        })() });
        if (us165.length > 1200) us165.shift();
        // 修217阶段5.2：出牌瞬间快照（reach 可达目标 / own 回合归属 / targets 声明目标 / added 借刀被杀目标 /
        // linked 连环状态）当场双写进账本；随后的 effZhu/effTgt 公共刻度在同一对象上补写（同一 snap 引用）。
        try {
          const sn217u = us165[us165.length - 1];
          if (sn217u && !sn217u._smartLedgerRec217) {
            const recU217 = get.smartLedgerEntry({
              round: sn217u.r || round || 0,
              actor: sn217u.a, kind: "useSnap", card: sn217u.card,
              snap: {
                h: sn217u.h, r: sn217u.r, own: sn217u.own || "",
                reach: sn217u.reach || [], targets: sn217u.targets || [], added: sn217u.added || [],
                linked: sn217u.linked || {},
              },
            });
            if (recU217) sn217u._smartLedgerRec217 = recU217;
          }
        } catch (x217us) { }
        // 修207（用户口径）：修205「打未定默认记忠」要加前提——只有当时「打主公的效益 > 打未定目标的效益」才记忠向。
        // 在出牌瞬间用 get.effect 记下：这张牌打主公的效益（effZhu，当时打不到为 null）、
        // 打各个目标的效益（effTgt），身份状态机据此决定「打未定」算不算立场。
        // 修209/210（用户口径）：行为记录是给所有人看的，一律站「局外视角」——自己按当前公开身份给公共刻度
        // （主/已定忠＝敌方 −8，已定反＝友方 +4.5，已定内/未定＝0），不用出牌者本人的态度表与修175 的个人档位；
        // 也不再借某个真实反贼玩家来套刻度（修210），场上没有已定反时照样有刻度。只有个人出牌算局势得失才用本人视角。
        try {
          const sn207 = us165[us165.length - 1];
          const effNames207 = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "qizha", "jinglei", "tiaoxin", "guohe", "shunshou", "lebu", "bingliang"];
          if (sn207 && actor && game.zhu && actor !== game.zhu && lib.smartAI !== false && effNames207.indexOf(cardName) >= 0) {
            const zk207 = get.smartIdKey(game.zhu);
            const want207 = [];
            if (reach165.indexOf(zk207) >= 0) want207.push(zk207);
            for (const tk207 of (sn207.targets || [])) {
              if (tk207 && tk207 !== zk207 && want207.indexOf(tk207) < 0) want207.push(tk207);
            }
            const eff207 = {};
            // 修210（用户口径）：局外公共刻度不再借某个真实反贼玩家来套，直接按当前公开信息自己给刻度
            // （主/已定忠 −8、已定反 +4.5、已定内/未定 0）：测量窗口内临时打开 _smartPubScale210 让 get.attitude
            // 返回公共刻度，同时用 _smartRawEffect180 跳过修175 个人档位、临时关掉修148 那批个人硬闸门，
            // 得到的就是「反方旁观者眼里这张牌打目标的收益」（目标技能/血量/手牌修正照常生效，无出牌者个人滤镜）。
            const prevCtx207 = (typeof CacheContext !== "undefined" && CacheContext.getCacheContext) ? CacheContext.getCacheContext() : null;
            const prevNoTrace207 = get._smartNoTrace207;
            const prevRaw207 = get._smartRawEffect180;
            const prevPub207 = get._smartPubScale210;
            const prevPubRoles207 = get._smartPubRoles210;
            const prevGate207 = lib.smartHardGateOff148;
            // 测量前先把每个存活者的公开身份（身份引擎当时的定性：忠/反/内/未定）拍成快照，刻度只读这份公开信息。
            try {
              const roles207 = {};
              for (const q207r of (game.players || [])) {
                if (!q207r) continue;
                let r207 = null;
                try { r207 = get.smartIdRoleOf(q207r); } catch (x207rr) { r207 = null; }
                roles207[get.smartIdKey(q207r)] = r207 || "";
              }
              for (const q207d of (game.dead || [])) {
                if (!q207d) continue;
                const kd207 = get.smartIdKey(q207d);
                if (Object.prototype.hasOwnProperty.call(roles207, kd207)) continue;
                let rd207 = null;
                try { rd207 = get.smartIdRoleOf(q207d); } catch (x207rd) { rd207 = null; }
                roles207[kd207] = rd207 || "";
              }
              get._smartPubRoles210 = roles207;
            } catch (x207pr) {
              get._smartPubRoles210 = null;
            }
            try {
              if (typeof CacheContext !== "undefined" && CacheContext.setCacheContext) CacheContext.setCacheContext(new CacheContext());
            } catch (x207c) { }
            get._smartNoTrace207 = true;
            get._smartRawEffect180 = true;
            get._smartPubScale210 = true;
            lib.smartHardGateOff148 = true;
            try {
              for (const wk207 of want207) {
                let pp207 = null;
                for (const q207 of (game.players || []).concat(game.dead || [])) {
                  if (q207 && get.smartIdKey(q207) === wk207) { pp207 = q207; break; }
                }
                if (!pp207) continue;
                let ev207 = 0;
                try { ev207 = get.effect(pp207, { name: cardName }, actor, actor) || 0; } catch (x207e) { ev207 = 0; }
                if (typeof ev207 === "number" && isFinite(ev207)) eff207[wk207] = Math.round(ev207 * 100) / 100;
              }
            } finally {
              get._smartNoTrace207 = prevNoTrace207;
              get._smartRawEffect180 = prevRaw207;
              get._smartPubScale210 = prevPub207;
              get._smartPubRoles210 = prevPubRoles207;
              lib.smartHardGateOff148 = prevGate207;
              try {
                if (typeof CacheContext !== "undefined" && CacheContext.setCacheContext) CacheContext.setCacheContext(prevCtx207);
              } catch (x207r) { }
            }
            sn207.effZhu = Object.prototype.hasOwnProperty.call(eff207, zk207) ? eff207[zk207] : null;
            sn207.effTgt = eff207;
            sn207.effView210 = "pub";
            // 修217阶段5.2：公共刻度（打主效益 effZhu / 打各目标效益 effTgt）补写进同一条 useSnap 账目。
            try {
              const rc217e = sn207._smartLedgerRec217;
              if (rc217e && rc217e.snap) { rc217e.snap.effZhu = sn207.effZhu; rc217e.snap.effTgt = eff207; rc217e.snap.effView = "pub"; }
            } catch (x217ue) { }
          }
        } catch (x207s) { }
      }
      if (game && text.indexOf("发动了【流离】") >= 0) {
        const lm165 = text.match(/^(.+?)对(.+?)发动了【流离】/);
        const li165 = game._smartLiuliLog || (game._smartLiuliLog = []);
        if (lm165) {
          const owner165 = lm165[1];
          for (let bi165 = d.flow.length - 2; bi165 >= Math.max(0, d.flow.length - 8); bi165--) {
            const bt165 = String(d.flow[bi165] && d.flow[bi165].text || "");
            const bm165 = bt165.match(/^(.+?)对(.+?)使用了(杀|火杀|雷杀|冰杀|决斗)【/);
            if (bm165 && bm165[2] === owner165) {
              let ap165 = null;
              for (const q165 of (game.players || []).concat(game.dead || [])) {
                if (!q165) continue;
                let nm165 = "";
                try { nm165 = get.translation(q165) || q165.name || ""; } catch (x165) { nm165 = ""; }
                if (nm165 === bm165[1] || q165.name === bm165[1]) { ap165 = q165; break; }
              }
              if (ap165) {
                const cmap165 = { "杀": "sha", "火杀": "huosha", "雷杀": "leisha", "冰杀": "bingsha", "决斗": "juedou" };
                li165.push({ h: (_status.globalHistory || []).length, r: round, a: get.smartIdKey(ap165), card: cmap165[bm165[3]] || "sha" });
                if (li165.length > 600) li165.shift();
                // 修217阶段5.3：流离记录（谁对谁出的杀/决斗被流离走了）双写入账。
                try {
                  const li217 = li165[li165.length - 1];
                  if (li217) get.smartLedgerEntry({ round: li217.r || round || 0, actor: li217.a, kind: "liuli", card: li217.card, snap: { h: li217.h, r: li217.r, card: li217.card } });
                } catch (x217li) { }
              }
              break;
            }
          }
        }
      }
    } catch (e165) {
    }
    // 修154：实时记录「被连环 / 解除连环」事件（game.log(player, "被连环" | "解除连环")），
    // 给身份引擎还原每次铁索连环到底是连上还是解锁。
    try {
      if (game && /(被|解除)连环$/.test(text)) {
        let who154 = null;
        for (const v154 of args || []) {
          if (v154 && typeof v154 === "object" && typeof v154.identity === "string") { who154 = v154; break; }
        }
        if (who154) {
          const ll154 = game._smartLinkLog || (game._smartLinkLog = []);
          ll154.push({ h: (_status.globalHistory || []).length, r: round, k: get.smartIdKey(who154), locked: text.indexOf("解除连环") < 0 });
          if (ll154.length > 600) ll154.shift();
          // 修217阶段5.3：连环/解锁记录双写入账（locked=1 被连环，0 解除连环）。
          try {
            const ll217 = ll154[ll154.length - 1];
            if (ll217) get.smartLedgerEntry({ round: ll217.r || round || 0, actor: ll217.k, kind: "link", snap: { h: ll217.h, r: ll217.r, locked: ll217.locked ? 1 : 0 } });
          } catch (x217lk) { }
        }
      }
    } catch (e154) {
    }
    // 修194c：实时记录伤害事件（globalHistory 的回合记录没有 damage 数组，技能伤害只能在发生瞬间按真实顺序记）。
    try {
      if (game && /受到(?:了)?来自.+?的.*伤害/.test(text)) {
        const ids194 = [];
        for (const v194 of args || []) {
          if (v194 && typeof v194 === "object" && typeof v194.identity === "string" && ids194.indexOf(v194) < 0) ids194.push(v194);
        }
        const find194 = (nm) => {
          if (!nm) return null;
          for (const q194 of (game.players || []).concat(game.dead || [])) {
            if (!q194) continue;
            let tn194 = "";
            try { tn194 = get.translation(q194) || q194.name || ""; } catch (e194f) { tn194 = ""; }
            if (tn194 === nm || q194.name === nm) return q194;
          }
          return null;
        };
        let tgt194 = actor || ids194[0] || null;
        let src194 = null;
        for (const q194 of ids194) {
          if (q194 !== tgt194) { src194 = q194; break; }
        }
        if (!src194) {
          const dm194 = text.match(/^(.+?)受到(?:了)?来自(.+?)的.*?伤害/);
          if (dm194) {
            if (!tgt194) tgt194 = find194(dm194[1]);
            src194 = find194(dm194[2]);
          }
        }
        if (tgt194 && src194 && tgt194 !== src194) {
          const hist194 = _status.globalHistory || [];
          const h194 = hist194.length;
          const rr194 = h194 > 0 ? hist194[h194 - 1] : null;
          const uc194 = rr194 && rr194.useCard ? rr194.useCard.length : 0;
          const arr194 = game._smartDmgLog194 || (game._smartDmgLog194 = []);
          arr194.push({
            h: h194,
            r: round,
            uc: uc194,
            s: get.smartIdKey(src194),
            t: get.smartIdKey(tgt194),
            ord: Math.max(0, h194 - 1) * 1000 + Math.min(uc194, 980) + 0.5 + (arr194.length % 100) * 0.001
          });
          if (arr194.length > 600) arr194.shift();
          // 修217阶段5.2：实时伤害日志（技能/无原牌伤害）双写入账——事发顺序 ord 当场定格。
          try {
            const dl217 = arr194[arr194.length - 1];
            if (dl217) {
              get.smartLedgerEntry({
                round: dl217.r || round || 0,
                actor: dl217.s, target: dl217.t, kind: "dmgLog",
                snap: { h: dl217.h, uc: dl217.uc, ord: dl217.ord },
              });
            }
          } catch (x217dl) { }
          try { get.smartBump("dmgLog194"); } catch (e194b) { }
        }
      }
    } catch (e194) {
    }
    // 修122：主公技（护驾/激将/救援/颂威/暴虐/制霸/黄天…）从定义上就是对主公有益的，
    // 同势力角色愿意配合＝表忠动作，这里单独取证，交给身份引擎当第①类"有益＝忠"证据。
    try {
      get.smartZhuSkillLine(actor, text, round);
    } catch (e) { }
    try {
      // 修67：弃牌不再当作表忠。原来只要"弃置了"南蛮/万箭/决斗/火攻就给他记 +0.6 亲主忠分，
      // 而弃牌阶段的弃置是手牌溢出、被拆被顺也会触发"弃置了"、技能弃牌（骁果弃杀）同样算——
      // 反贼因为"范围里没敌人"扔掉顺手+南蛮，反而在主忠账本里洗白（r20261211-144848 标乐进）。
      // 真正的表忠只有两条：把牌给别人、对敌人出手，都由 useCard/damage/skill 账本负责。

      if (actor && text.indexOf("发动了【") >= 0) {
        // 修19：技能使用方向统计（技能 × 施放方阵营 → 目标阵营），用来查"技能用反"
        try {
          const mm = text.match(/发动了【(.+?)】/);
          if (mm && game) {
            const camp = (id) => id === "zhu" || id === "zhong" ? "M" : id === "fan" ? "F" : id === "nei" ? "N" : "?";
            const t = game._smartSkillUse || (game._smartSkillUse = {});
            const rec = t[mm[1]] || (t[mm[1]] = { n: 0, by: {}, tn: {} });
            rec.n++;
            rec.by[actor.identity || "?"] = (rec.by[actor.identity || "?"] || 0) + 1;
            let names = [];
            const plain = text.replace(/<[^>]+>/g, "").replace(/#b/g, "");
            const tm = plain.match(/^(.+?)对(.+?)发动了【/);
            if (tm) names = tm[2].split("、").filter(Boolean);
            if (!names.length) names = ["<自己>"];
            for (const nm of names) rec.tn[nm] = (rec.tn[nm] || 0) + 1;
          }
        } catch (e) {
        }
        // 修212：突袭拍快照——记下发动者、当时选的目标名单、以及发动瞬间主公手牌数。
        // 技能夺牌入账时要判断「当时主公手里有牌（本来能偷）却被跳过、改偷身份未定的人」＝表忠（pro），
        // 这个判断必须用发动当时的公开信息，不能等事后主忠/反翻牌再回头算。
        try {
          const plain212 = String(text || "").replace(/<[^>]+>/g, "").replace(/#[a-z]/g, "");
          if (plain212.indexOf("发动了【突袭】") >= 0 && game) {
            const m212 = plain212.match(/^(.+?)对(.+?)发动了【突袭】/);
            const tg212 = [];
            if (m212) {
              for (const tn212 of String(m212[2] || "").split("、")) {
                const nm212 = tn212.trim();
                if (!nm212) continue;
                for (const q212 of (game.players || []).concat(game.dead || [])) {
                  if (!q212 || q212 === actor) continue;
                  let qn212 = "";
                  try { qn212 = get.translation(q212) || q212.name || ""; } catch (x212n) { qn212 = ""; }
                  if (qn212 === nm212 || q212.name === nm212) { tg212.push(get.smartIdKey(q212)); break; }
                }
              }
            }
            let zc212 = 0;
            try {
              if (game.zhu && (!game.zhu.isAlive || game.zhu.isAlive())) zc212 = game.zhu.countCards("h") || 0;
            } catch (x212z) { zc212 = 0; }
            const tsl212 = game._smartTuxiSnap || (game._smartTuxiSnap = []);
            tsl212.push({ h: ((typeof _status !== "undefined" && _status.globalHistory) || []).length, r: round, a: get.smartIdKey(actor), tg: tg212, zc: zc212 });
            if (tsl212.length > 80) tsl212.shift();
          }
        } catch (x212s) { }
        const SKILLS = ["骁果", "反间", "离间", "天义", "强袭"];
        let hit = null;
        for (const sn of SKILLS) {
          if (text.indexOf(sn) >= 0) {
            hit = sn;
            break;
          }
        }
        if (hit) {
          let tgt = null;
          // 修198：player.logSkill 会把目标包成数组（game.log(this, "对", [target], "发动了", "【骁果】")），
          // 原来只认直接挂在 args 里的 player 对象，数组里的目标找不到，骁果等技能从未进入行为账本。
          const pickTgt198 = (arr) => {
            if (!arr) return null;
            if (Array.isArray(arr)) {
              for (const v of arr) {
                const r = pickTgt198(v);
                if (r) return r;
              }
              return null;
            }
            if (typeof arr === "object" && typeof arr.identity === "string" && arr !== actor) return arr;
            return null;
          };
          for (const v of args || []) {
            tgt = pickTgt198(v);
            if (tgt) break;
          }
          if (!tgt && game && game.players) {
            // 日志文本兜底：标乐进对张角发动了【骁果】
            const plain198 = String(text || "").replace(/<[^>]+>/g, "").replace(/#[a-z]/g, "");
            const mt198 = plain198.match(/^(.+?)对(.+?)发动了【/);
            if (mt198) {
              const tn198 = mt198[2].trim();
              for (const q198 of (game.players || []).concat(game.dead || [])) {
                if (!q198 || q198 === actor) continue;
                let qn198 = "";
                try { qn198 = get.translation(q198) || q198.name || ""; } catch (e198) { qn198 = ""; }
                if (qn198 === tn198 || q198.name === tn198) { tgt = q198; break; }
              }
            }
          }
          if (tgt) {
            // 4.0.1（局外视角）：不再用 smartKnowId(actor,tgt)（里面会读 actor 的 zhibi 私有知情），
            // 也不再把「打任何已知非主公」都记成表忠。只看公开/引擎推定的目标侧：
            // 打主忠→anti，打已定反→pro，打内奸/未定→中性。
            let sideMk400 = "?";
            try {
              sideMk400 = typeof get.smartGiveSide400 === "function" ? get.smartGiveSide400(tgt) : "?";
            } catch (xMk400) { sideMk400 = "?"; }
            if (sideMk400 === "M") get.smartRecordLoyalMark(actor, "anti", hit, 2);
            else if (sideMk400 === "F") get.smartRecordLoyalMark(actor, "pro", hit, 0.7);
            // 修67：技能打人也要进敌意账本。原来只在目标身份已知时记一条 marks，主忠视角等于没看见：
            // 标乐进(反)用【骁果】弃主公一张基本牌（不产生伤害），useCard 与 damage 都是空的，
            // dirMain 一直是 0，主忠的"队友兜底"照样把他抬到 +2.5，还两次【直谏】送装备。
            get.smartRecordSkillHit(actor, tgt, hit);
          }
        }
      }
    } catch (e) {
    }
    // 修216（用户口径·只认公开流水）：【突袭】夺牌改从出牌流水文本直接落账。
    // 之前靠 cardMove 的 lose 事件往父事件链上爬找 gain 获得者（修211/212/215），实战全程零命中
    //（「技能夺牌记敌/越主表忠」恒 0、张辽第1轮突袭王平/华佗两条全丢，张辽零证据被排除法推成内奸）。
    // 现在：紧跟在「X对A、B发动了【突袭】」快照后面、同一回合 history 内的「X从Y获得了…」流水
    //（Y 必须在突袭目标名单里、且还没进入出牌阶段——出了出牌阶段之后的「从…获得了」是顺手牵羊等牌的结算），
    // 就记一条夺牌账进 game._smartTheftLog216（只存原始事实 + 事发当时的公开身份/主公手牌快照，不回溯），
    // 再由 smartHistoryCache 重放时灌进 _smartTheftDir 给身份状态机用。
    try {
      if (game && text.indexOf("从") >= 0 && text.indexOf("获得了") >= 0) {
        const plain216 = String(text || "").replace(/<[^>]+>/g, "").replace(/#[a-z]/g, "");
        const mg216 = plain216.match(/^(.+?)从(.+?)获得了/);
        if (mg216) {
          const thNm216 = String(mg216[1] || "").trim();
          const vtNm216 = String(mg216[2] || "").trim();
          const findp216 = (nm216) => {
            for (const q216 of (game.players || []).concat(game.dead || [])) {
              if (!q216) continue;
              let qn216 = "";
              try { qn216 = get.translation(q216) || q216.name || ""; } catch (x216q) { qn216 = ""; }
              if (qn216 === nm216 || q216.name === nm216) return q216;
            }
            return null;
          };
          const thp216 = thNm216 ? findp216(thNm216) : null;
          const vtp216 = vtNm216 ? findp216(vtNm216) : null;
          if (thp216 && vtp216 && thp216 !== vtp216) {
            const thK216 = get.smartIdKey(thp216);
            const vtK216 = get.smartIdKey(vtp216);
            const h216 = ((typeof _status !== "undefined" && _status.globalHistory) || []).length;
            const tsl216 = game._smartTuxiSnap || [];
            for (let i216 = tsl216.length - 1; i216 >= 0; i216--) {
              const s216 = tsl216[i216];
              if (!s216 || s216.h !== h216 || s216.a !== thK216) continue;
              // 出了出牌阶段后的「从…获得了」不是突袭（是顺手牵羊/借刀等牌的结算）
              if (game._smartTurnUseSeen === thK216) break;
              if ((s216.tg || []).indexOf(vtK216) < 0) break;
              const got216 = s216.got || (s216.got = []);
              if (got216.indexOf(vtK216) >= 0) break;
              got216.push(vtK216);
              // 事发当时（首次见证）的公开身份，事后翻牌不回溯改判
              let vSide216 = "?";
              try {
                if (vtp216 === game.zhu || vtp216.identity === "zhu") vSide216 = "M";
                else if (vtp216.identityShown || (typeof vtp216.isAlive === "function" && !vtp216.isAlive())) {
                  if (vtp216.identity === "zhong" || vtp216.identity === "mingzhong") vSide216 = "M";
                  else if (vtp216.identity === "fan") vSide216 = "F";
                }
              } catch (x216s) { vSide216 = "?"; }
              let zhuSkip216 = 0;
              try {
                if ((s216.zc || 0) > 0 && (s216.tg || []).indexOf(get.smartIdKey(game.zhu)) < 0) zhuSkip216 = 1;
              } catch (x216z) { zhuSkip216 = 0; }
              const tl216 = game._smartTheftLog216 || (game._smartTheftLog216 = []);
              tl216.push({
                h: h216, round: round || s216.r || 1, r: s216.r || round || 1,
                thiefKey: thK216, victimKey: vtK216, thief: thNm216, victim: vtNm216,
                skill: "tuxi", vSide: vSide216, zhuSkip: zhuSkip216
              });
              if (tl216.length > 80) tl216.shift();
              // 修217阶段4：突袭夺牌同步入账（夺主忠/夺已定反/越主偷未定的定性快照，事发定格不回溯）。
              try {
                get.smartLedgerEntry({
                  round: round || s216.r || 1,
                  actor: thK216,
                  target: vtK216,
                  kind: "theft",
                  skill: "tuxi",
                  snap: { vSide: vSide216, zhuSkip: zhuSkip216, h: h216 },
                });
              } catch (x217m4) { }
              break;
            }
          }
        }
      }
    } catch (x216t) {
    }
    const seen = ["sha", "juedou", "huogong", "guohe", "shunshou", "jiedao", "nanman", "wanjian", "luanwu"];
    if (actor && cardName && seen.indexOf(cardName) >= 0 && game && game.players) {
      const list = [];
      for (const p of game.players) {
        if (!p || p === actor) continue;
        if (typeof p.isAlive === "function" && !p.isAlive()) continue;
        let a = 0;
        _status.smartLogQuiet = true;
        try {
          a = get.attitude(actor, p);
        } catch (e) {
          a = 0;
        }
        _status.smartLogQuiet = false;
        list.push((get.translation(p) || p.name || "?") + "(" + (p.identity || "-") + ")=" + (typeof a === "number" ? a.toFixed(2) : a));
      }
      d.flow.push({ round, text: "[判定] " + (get.translation(actor) || actor.name || "?") + " 对存活者态度：" + list.join("　") });
    }
    if (d.flow.length > 2e4) d.flow.splice(0, d.flow.length - 2e4);
  }
  /** 幂等安装 game.log 钩子（每局只装一次）。 */
  smartHookLog() {
    try {
      get.smartInitLedger217();
    } catch (e217h) {
    }
    try {
      get.smartInitMoveCard400();
    } catch (e400h) {
    }
    try {
      get.smartInitDimeng400();
    } catch (e400dh) {
    }
    try {
      get.smartInitDecline400();
    } catch (e400ch) {
    }
    if (!game || game._smartLogHooked) {
      try {
        get.smartInitJieming193();
      } catch (e193h) {
      }
      try {
        get.smartInitHuangtian194();
      } catch (e194h) {
      }
      return;
    }
    try {
      get.smartInitJieming193();
    } catch (e193h2) {
    }
    try {
      get.smartInitHuangtian194();
    } catch (e194h2) {
    }
    game._smartLogHooked = true;
    const orig = game.log;
    game.log = function() {
      try {
        if (get.smartLogFlow) get.smartLogFlow(Array.from(arguments));
      } catch (e) {
      }
      return orig.apply(this, arguments);
    };
  }
  smartLogEvent(type, player, detail) {
    if (typeof _status === "undefined" || !game) return;
    const dbg = _status.smartDebug || (_status.smartDebug = { items: [], keys: {}, events: [] });
    if (!dbg.events) dbg.events = [];
    if (dbg.events.length >= 2e3) return;
    const cleanName = (p2) => {
      let nm = "";
      try {
        nm = String(get.translation(p2) || p2 && p2.name || "?");
      } catch (e) {
        nm = "?";
      }
      nm = nm.replace(/<[^>]+>/g, "").replace(/\[object [^\]]*\]/g, "").trim();
      return nm || p2 && p2.name || "?";
    };
    dbg.events.push({
      round: game.roundNumber || 0,
      type,
      who: player ? cleanName(player) : "?",
      id: player && player.identity || "-",
      detail: String(detail || "")
    });
  }
  /* ================= 3.0.5 热更：不重装 APK 也能换 AI 文件 ================= */
  /** Capacitor 原生 HTTP：iOS 自定义 scheme 下 fetch 跨源会被 WebKit 拒绝，改走原生请求 */
  smartHotNativeHTTP() {
    try {
      const cap = window.Capacitor;
      const p = cap && cap.Plugins && cap.Plugins.CapacitorHttp;
      return p && typeof p.request === "function" ? p : null;
    } catch (e) {
      return null;
    }
  }
  async smartHotReadText(url) {
    const http = get.smartHotNativeHTTP();
    if (http) {
      const r = await http.request({ url, method: "GET", responseType: "text", connectTimeout: 10000, readTimeout: 20000 });
      const status = r && r.status !== undefined ? r.status : 200;
      if (status >= 400) throw new Error("HTTP " + status);
      const data = r && r.data;
      if (typeof data === "string") {
        return data;
      }
      if (data && typeof data === "object" && typeof data.data === "string") {
        return data.data;
      }
      return JSON.stringify(data);
    }
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.text();
  }
  /** iOS/Android 壳的 Documents 覆盖层：写文件即生效，不必依赖 service worker */
  smartHotNativeFS() {
    try {
      const cap = window.Capacitor;
      const p = cap && cap.Plugins && cap.Plugins.Filesystem;
      return p && typeof p.writeFile === "function" ? p : null;
    } catch (e) {
      return null;
    }
  }
  async smartHotWriteDocuments(entries) {
    const fs = get.smartHotNativeFS();
    if (!fs) {
      return 0;
    }
    let n = 0;
    for (const it of entries) {
      await fs.writeFile({
        path: String(it.path).replace(/^\/+/, ""),
        data: it.text,
        directory: "DOCUMENTS",
        encoding: "utf8",
        recursive: true
      });
      n++;
    }
    return n;
  }
  async smartHotClearDocuments() {
    const fs = get.smartHotNativeFS();
    if (!fs || typeof fs.deleteFile !== "function") {
      return 0;
    }
    let n = 0;
    for (const p of get.smartHotFiles()) {
      try {
        await fs.deleteFile({ path: p, directory: "DOCUMENTS" });
        n++;
      } catch (e) {
      }
    }
    return n;
  }
  /** 会随热更替换的文件（相对 APK 内 assets/public 的路径） */
  smartHotFiles() {
    return [
      "noname/get/index.js",
      "noname/get/audio.js",
      "game/update.js",
      "card/standard.js",
      "card/jiubian.js",
      "character/shenhua.js",
      "character/tw.js",
      "character/xianding.js",
      "mode/guozhan.js",
      "mode/boss.js",
      "mode/identity.js"
    ];
  }
  /** 修188：安卓 APK 内置的 game/update.js 不随热更换，lib.changeLog 里没有热更版说明；
      * 最近几版说明内嵌在 index.js 里做最终兜底，保证版本说明弹窗能看到真实内容。 */
  smartHotNotes188() {
    return {
      "3.2.10": [
        "※ 3.2.10-hot（修216 突袭夺牌改从出牌流水直接落账：张辽第1轮突袭王平/华佗被漏记、零证据被排除法推成内奸）※",
        "修216【张辽突袭没记忠】：修211/212/215 一路靠 cardMove 的 lose 事件往父事件链上爬找 gain 获得者，实战从未命中（技能夺牌记敌/越主表忠恒 0、张辽第1轮对王平/华佗突袭两条全丢）。现在改为只认公开流水：日志钩子看到「X对A、B发动了【突袭】」拍快照（修212 已有），紧跟其后、同一回合 history 条目内、还没进入出牌阶段之前的「X从Y获得了…」（Y 在突袭目标名单里）就落一条夺牌账进 game._smartTheftLog216（键统一 smartIdKey pN；被夺者当时的公开身份 vSide 与「主当时有手牌却没偷主」的 zhuSkip 都在事发当场定格，事后翻牌不回溯）。smartHistoryCache 重放时把它灌进 _smartTheftDir 供身份状态机 acts151 消费：夺主忠→anti、夺已定反→pro、越主偷未定→pro（修212 口径不变）。事件链配对路径不再处理 tuxi（避免同一次夺牌记两遍），巧变/反馈/劫营/奇袭保留原路径。行为缓存升到216，旧缓存清一次按新口径重放定格。",
        "※ 3.2.10-hot（修215 技能夺牌取证改读事发轮次：第 1 轮突袭越主表忠不再因结算时轮次错位被跳过；重建前清空夺牌账本防重复累积）※",
        "修215【张辽突袭越主表忠没记上（第2轮才生成日志时轮次错位）】：修212 的「突袭当时主有手牌却没偷主、改偷未定者→表忠」在结算时用「现在的 game.roundNumber」去比「快照里事发当场的轮次」——快照存的是第 1 轮、结算发生在第 2 轮，一比就 continue 跳过，于是张辽第1轮对孙尚香、袁绍突袭（主孟获当时4手牌）没记成忠。现在夺牌取证改用这批 cardMove 事件所属 history 条目上钉好的真实轮次（修199 的 _smartRoundNo，缺时退回 game.roundNumber），快照比对的 rn212 与 _smartTheftDir 条目的 round 字段都用它，第1轮行为落回第1轮序号。同时 smartHistoryCache 重建前先清空 game._smartTheftDir 再重放填充，修掉同一批夺牌跨多次重放反复 push 累积、acts151 的 _td211 引用去重挡不住不同对象的问题。行为缓存升到215，旧缓存清一次按新口径重放定格。",
        "※ 3.2.10-hot（修214 用出去的借刀杀人也进身份行为序列：C 已定按「想杀 C」记（C 主/忠→anti、C 反→pro）；C 未定按「想抢被借刀人 B 的武器」记到 B；B 也未定→中性）※",
        "修214【借刀打出去时的身份方向】：出牌流水快照给借刀单独拍「被杀目标 C」（complexTarget 的 addedTarget 不在 targets 里）；行为序列不再整条跳过用出去的借刀：有 C 时先挂 t=C、jb=[B]，结算时按当时公开身份现算落点——C 已定性就按 C 记（主/忠→anti、反→pro），C 未定就落到被借刀人 B（主/忠→anti、反→pro、B 也未定→中性不记方向）；用出去的牌是直接行为方向，不按弃牌反向取证反转。旧账本里「被迫伤害给借刀者记 0.5 半权」保留但会被状态机结果覆盖，不重复计分。行为缓存升到214，旧缓存清一次按新口径重放定格。",
        "※ 3.2.10-hot（修213 修正借刀杀人弃牌口径：弃掉的借刀没指定被杀目标，只按被借刀人 B（有武器、合法可被借刀）算落点，方向照弃牌反向取证）※",
        "修213【弃掉的借刀哪来的被杀目标】：修212 给借刀杀人弃牌枚举(被借刀人 B, 被杀目标 C)合法对是错的——牌没用出去就没有 C。现在弃掉的借刀只按被借刀人 B 算：B 有武器且是借刀合法目标就进入 reach，之后走原有弃牌方向规则（落点主/忠→pro、落点反→anti、B 未定→半分）；「主公够得着却弃攻击牌」也简化为主公自己能不能当被借刀人。典韦本局结果不变（唯一合法 B 是带雌雄剑的曹丕=主 → 记 pro）。行为缓存升到213，旧缓存清一次按新口径重放定格。",
        "※ 3.2.10-hot（修212 弃借刀杀人/突袭没记忠：借刀弃牌入弃牌方向取证（被杀目标已定按想杀谁、未定按想抢被借刀人武器）；技能夺牌键归一 pN；突袭当时主有手牌却偷未定→记忠）※",
        "修212【典韦弃借刀杀人没记忠、张辽突袭郭嘉许攸没记忠】：①弃牌方向取证名单（ddNames152 与「主公够得着却弃攻击牌」atkMain）补上借刀杀人 jiedao；合法对 (被借刀人 B, 被杀目标 C) 在弃牌时枚举存进 smartDiscDir.jpair，状态机结算时按用户口径定方向：C 已定性→按「想杀 C」算（C 主/忠→pro、C 反→anti），C 未定→按「想抢 B 的武器」算（B 主/忠→anti、B 反→pro、B 也未定→半分）；②技能夺牌 _smartTheftDir 的 thiefKey/victimKey 改用 smartIdKey（\"p\"+playerid），修掉原来存 playerid 与 acts151/labNow 的 pN 键对不上、条目落不到人头的 bug；③日志钩子遇到「发动了【突袭】」拍快照（发动者、目标名单、当时主公手牌数），夺牌配对时：若发动瞬间主公手里有牌（突袭合法目标）却不在目标名单、被夺者身份未定，该条按 pro（表忠）入身份行为序列；夺主忠→anti、夺已定反→pro 不变。行为缓存升到212，旧缓存清一次按新口径重放定格。",
        "※ 3.2.10-hot（修211 顺手/兵粮等控制牌补可达快照：放着已定反不打改打未定→记表反；技能夺牌修复 gain 配对；驱虎范围内没有正收益目标不出）※",
        "修211【袁绍顺手打未定黄忠没定性、徐晃兵粮误贴未定张郃、荀彧驱虎反伤队友】：①过河/顺手/乐/兵（CTRL55）入行为序列时补带出牌瞬间的可达目标快照 alt（原来只有杀/决斗/火攻等 ATTK55 带），修205/修207 的「打未定」分支就能看到「当时攻击范围内有没有已定反/已定忠可打」——袁绍顺手牵羊/兵粮都打未定的黄忠、放着已定反姜维不打，记 anti 表反（原来 a.alt 为空，走了修207 中性不记）；②技能夺牌配对修复：globalHistory.cardMove 里只有 lose 事件，gain 只写进 player.getHistory(\"gain\")，原代码在 cardMove 里找 name===\"gain\" 永远配不到（「技能夺牌记敌」恒为 0），现改为顺着 lose 事件的父事件链找 gain/gainMultiple 的获得者（旧 gain 分支保留做兜底）；同时把 game._smartTheftDir 的技能夺牌并入行为序列（harmCtrl，夺主忠→anti、夺已定反→pro），张郃巧变抢主公刘禅的桃被记成打主忠→定性为反，徐晃不会再把兵粮贴给未定队友；③get.order 遇到 quhu 时惰性包一层 ai.result.target（幂等）：拼点对象攻击范围内有人可打、但没有任何 get.damageEffect>0 的正收益目标时返回 −1（原版返回 0，0 分技仍会出，赢了拼点后强制 chooseTarget 只能挑队友吃 1 点伤害），没有正收益目标就不驱虎。行为缓存升到211，旧缓存清一次按新口径重放定格。",
        "※ 3.2.10-hot（修210 行为记录改局外公共刻度：按当前公开身份自己估算刻度（不借真实反贼玩家），打未定前提取公共账本；无懈挡掉打主公/已定忠的负面锦囊记一条帮主）※",
        "修210【刘禅顺手/兵粮打曹丕、曹丕帮主无懈却没定性】：①修207「打主效益＞打未定效益才记忠」的两个效益值不再用出牌者本人态度表，也不用临时借某个已定反玩家来套，改为出牌瞬间在测量窗口内把 get.attitude 换成局外公共刻度自己估算（主/已定忠＝敌方 −8、已定反＝友方 +4.5、已定内/未定＝0），并跳过修175 个人档位、临时关掉修148 那批个人硬闸门，只保留目标技能/血量/手牌修正（如曹丕放逐）；这样“别人觉得你是因为打主不划算才去打的未定”（如主公是曹丕）→判中性不记方向，场上还没有已定反时同样有刻度、不再退回归档；②身份行为采集新增【无懈可击】：无懈的触发源确实是打主公/已定忠的单体负面锦囊（决斗/火攻/过河/顺手/乐/兵）时，给无懈者记一条 help（指向被保护目标，主/已定忠→pro，已定反→anti，未定不记）；AOE/五谷桃园/判定阶段的无懈不记。行为缓存升到210，旧缓存清一次按新口径重放定格。",
        "※ 3.2.10-hot（修208 国色/断粮 check 溢出放宽：手牌溢出时，反正要弃的牌转乐/兵贴敌有正收益就用，不再因无懈值6得0分被留住）※",
        "修208【大乔弃方片不用来乐敌人】：【国色】（以及断粮系 olduanliang / duanliang1 / sgduanliang）原版 check(card)=6−get.value(card)，无懈可击基准值 6 正好得 0 被当成不划算，1 血手牌溢出的角色宁可取消国色、把 ♦Q 无懈留到弃牌阶段扔掉。现在在 get.order 首次遇到这 4 个技能名时惰性包一层 check（幂等，只改运行时 lib.skill[x].check，不动 character/*.js 等热更清单外文件），只在同时满足以下条件才放宽：①出牌阶段手牌溢出 player.needsToDiscard()>0；②用弃牌阶段同一把尺 get.useful 排序，这张牌排不进能留下的前 N 张（N=getHandcardLimit，即本来就要被弃掉的那批；无懈♦Q 排第2、上限1 → 符合；桃♦排第1 → 不符合，不放宽）；③有能贴的敌人：player.canUse(vcard,p)（自带判定区/兵粮距离限制）且态度 < −0.5，并且 smartDelayLethalTarget 不让位（这回合能直接打死可贴目标就不贴）。满足时只要这张牌转成乐/兵对某个可贴敌人的 get.effect 有正收益，就返回 6（在多张同花色牌里优先被用掉）；试算期间静音 smartBump 与 trace 记录，其它任何情况原样返回原版 check 结果。",
        "※ 3.2.10-hot（修207 打未定记忠加前提：打主公的效益高过打未定目标才算忠向，反贼打曹丕这类低收益主公不再被误判成忠）※",
        "修207【郭嘉打孙权被误判成忠、袁绍被误认内奸】：修205「打未定默认记忠」加前提——出牌瞬间用 AI 自己的 get.effect 记下“这张牌打主公的效益”与“打该未定目标的效益”，只有打主效益＞打未定效益（＝放着更赚的主公不打、转打未定）才记忠向；打主效益不高于打未定、或当时根本打不到主公，这一手说明不了立场，不记方向（中性，不触发逆转计数）。修复曹丕当主公（反贼打他收益低过打未知）时郭嘉第1轮火攻/连拆孙权被记成忠向、全桌把他当忠队友，孙坚与郭嘉互殴、孙权被打还把他当队友的问题；袁绍顺手牵羊未定孙权也不再被记成忠向，杀主就是纯反贼，不会被任命成“当前内奸”；徐晃贴未定董卓的兵粮同样不再凭空得忠向。",
        "※ 3.2.10-hot（修206 换武器看射程收益：该换长武器时先装再出杀，连弩不再被0态度路人撑虚高）※",
        "修206【董卓弃青龙偃月刀不装上打人】：①get.equipResult 新增“换武器解锁射程”修正（smartWeaponRangeGain206）：武器牌换装时若新攻击范围更大、手牌有杀、当前射程内没有任何态度≤-0.5且杀收益>0的敌人（本回合杀本来就出不去）、而换上后射程内多了这样的敌人，就按这些新够到敌人的收益正数装武器，不再因为静态 equipValue 差（青龙偃月刀4 − 诸葛连弩9）被判 0 或走 value2>0 的提前返回；现有武器已够得着敌人时不插手（连弩能连杀近身敌人时不会被长武器换掉）；②诸葛连弩 equipValue 的“距离≤1 有可杀且估值>0 的人”门槛改为要求真敌人（态度≤-0.5），荀彧这种态度0.00的未定目标不再让连弩拿到 9 分虚高（返回1），青龙在手牌里的价值恢复为 max(0.1, 4−1)=3，弃牌阶段不再当废牌扔掉。",
        "※ 3.2.10-hot（修205 删内奸嫌疑与回溯、打未定默认记忠，主忠不再误杀未定忠臣）※",
        "修205【未定忠臣被当内奸误杀】：①删除态度调整里的旧内奸嫌疑支路（smartTraitorScoreExcluding 嫌疑分 / smartNeiSuspect 弃牌共识 / smartTraitorParts.giftF 帮反送牌 / smartNeiEvidence 证据扣分），主忠对未定目标不再被嫌疑分压负；②主忠侧未定目标态度不再按旧账本 smartStance 回溯立场分压负（add=ev*4 改为 add=0），只保留打主/打我方的硬证据；③身份状态机打未定（harm/harmCtrl）默认记忠，只有当时只能打到已知反才记反，孙尚香这类全程打未定目标的忠不再落到身份未定。",
        "※ 3.2.10-hot（修204 主内单挑公开内奸不再误判阵亡，修复主公态度归0乱弃杀/AOE/兵粮）※",
        "修204【主内单挑乱弃牌】：①smartNeiDeadPublic151 只认已阵亡的内奸，存活且 identityShown 的公开内奸不再被当成内奸位定死；②smartIdEngineBuild 对存活且已公开身份的内奸直接设为当前内奸，不再要求逆转次数≥1，role 中已有的 nei 也不再清空当前内奸；③修复反清完后 engine.nei 被清空导致 smartIdAnchor 落进内奸平衡返回 0：刘禅→标潘凤恢复 -5，主公【杀】不再因 smartFoeLevel 不认敌而吃 −6 排序、南蛮不再敌方收益0、兵粮不再无可贴目标。",
        "※ 3.2.10-hot（修203 技能基准排序不吃手牌阶段惩罚、残局 AOE 命中门槛按敌人数封顶）※",
        "修203【太史慈天义/张角残局万箭】：①get.smartOrderBonus/smartOrderMemoryBonus 只对真实手牌 Card 生效，技能 ai.order 用 {name:\"sha\"} 这类虚拟牌查基准排序时不再叠加本回合“够不着敌人就 −6”等加减分，太史慈无敌人可杀时【天义】恢复 2.2 正常发动拼点消耗敌手牌；②smartFoeLevel 判断【杀】是否够得着时改按具体牌 lib.filter.targetInRange 判断，识别天义2等无距离限制修正，拼赢后能正常出杀；③smartAoeNet 的命中人数门槛从固定 1.5 改为按非友方存活目标数封顶（1 个敌人要求无懈前原始命中≥1，2 个及以上仍 1.5），净收益仍乘无懈因子并保留原己方损失/主公危险/收益≥6 条件，修复张角残局单挑曹丕时万箭净收益 +130 仍被拦。",
        "※ 3.2.10-hot（修202 身份记账按出牌原目标、军师观星判定牌优先、五谷嵌套无懈按单目标得失）※",
        "修202【同疾改目标/军师观星/五谷嵌套无懈】：①同疾、流离等改目标不再污染身份引擎：记录出牌声明时原始目标快照，同疾改目标后按原目标记行为，被转移目标的伤害不重复反向记账，修复邓艾杀郭嘉被袁术同疾改成杀袁术而误判忠。②特殊身份主公技【军师】观星 AI：按判定区解决顺序逐张给剩余牌堆选最佳判定牌放牌堆顶，价值>5 的牌用 push 排在判定牌之后，不再 unshift 到判定牌前面，修复孙亮闪电被♠2八卦阵顶掉判定牌劈死。③五谷/桃园嵌套无懈按“这一次被无懈目标”的原效果得失计算（get.effect 含态度），不再拿整张五谷全部目标净值，也不写“目标是己方就不出无懈”硬编码；smartWuxieGroup 五谷排位加成与修112统一为仅掉血敌人生效，修复孙策反无懈自家荀彧五谷。",
        "※ 3.2.10-hot（修201 身份认定简化：忠反只看最后一次行为，唯一当前内奸按逆转次数换位）※",
        "修201【身份认定简化与三处日志修复】：①忠/反只看最后一次有效方向行为（pro→忠，anti→反），取消双面、内奸嫌疑候选排行榜、倾向提前点名和名额补位；行为与本人上一条方向不同才 rev++，rev 严格高于当前内奸才接任，前内奸立即按自己的最后一条行为重定公开身份，并列不换人；公开内奸死亡/亮明后清空当前内奸且不再指定。②黄月英式摆烂误记：反贼本人弃攻击牌按真实身份直接豁免，不再依赖“已公开打主”的立场推断；可达敌人判断只认身份引擎/已亮明身份，去掉公开立场 fallback。③曹丕放逐：明确排除【放逐】链路的摸牌/翻面，不记作给反送牌或伤害，不再因此被判内奸。④内奸卢植死亡后主公仍铁索严颜：删除双面/neiSuspects 强制内奸锚点，旧排行点内全部停用，严颜只按最后一条行为定格，不再添加“跳过打已公开内奸旧行为”的例外。",
        "※ 3.2.10-hot（修200 恢复行为首次评估定格：删除 tao none 在目标翻牌后的事后重评）※",
        "修200【禁止事后重算/恢复首次评估定格】：修199允许“行动时目标未翻牌、后来翻牌为反/忠”的 tao 行为从 none 重新评估，属于按后来公开的身份回溯改判旧行为，违背首次评估即定格的口径。现已删除该分支：缓存的 none 保持 none，旧行为不再被后来的翻牌重判；同时行为缓存标记升到200清一次旧缓存。修199其余修复（缓存守卫统一、送闪同轮配合、内奸嫌疑按逆转计数优先、刚烈弃牌选择）保留。",
        "※ 3.2.10-hot（修199 修内奸逆转计数器与送闪配合，刚烈不再先扣血再弃两张）※",
        "修199【内奸嫌疑计数与曹仁跳内/刚烈】：①calcPlaced151残留的旧版 _smartActDir195 守卫统一，修复每次重建都清空行为缓存和 _smartIdEng、导致旧行为反复重判；②送闪配合改为按当前回合真实轮次匹配同轮黄天给闪，不再只靠 globalHistory 计数对账，庞德式“黄天帮主+杀张角换雷击”不再被记成反复横跳；③内奸嫌疑按逆转次数优先，逆转>0者进嫌疑名单且不能被名额补成忠臣吃 +2.50 保底；④刚烈 AI 若掉血后手牌必然溢出或1血，改为直接弃两张牌，不再先吃伤害再在弃牌阶段弃两张。",
        "※ 3.2.10-hot（修198 修骁果等技能日志目标取数：从数组目标里正确取到被发动者并入行为账本）※",
        "修198【骁果等技能行为目标提取】：player.logSkill 输出日志时把目标包成数组（game.log(this, \"对\", [target], \"发动了\", \"【骁果】\")），smartLogFlow 原来只认直接挂在 args 里的 player 对象，数组里的目标取不到，骁果虽在技能使用统计里计数，却从未调用 smartRecordSkillHit 进入身份引擎行为账本。现在目标提取支持递归展开数组，并加“XX对YY发动了【技能】”文本按名字兜底匹配，行为缓存标记升到198重算；骁果对主公/忠臣会正常记 harmCtrl→anti。",
        "※ 3.2.10-hot（修197 修黄天给闪键名对不上身份状态机，华佗给闪后张角不再电他）※",
        "修197【黄天给闪记录键格式对齐】：smartRecordZhuSkillHelp 原来把给牌者存成 playerid/name 原值（如“2”/“huatuo”），身份引擎行为序列与状态机用的是规范键 pN；两套键对不上导致修195新增的黄天给闪 help 行为没落到给闪者身上、送闪配合的 gaveShan195 也匹配不到，华佗给张角黄天后仍被当成打主公的反贼，张角雷击仍锁定1血华佗。现在记录与查询统一用 get.smartIdKey(p)（pN），身份引擎构建时再用 normZhuKey195 兼容旧原值记录，并把行为缓存标记升到197清旧状态重算。",
        "※ 3.2.10-hot（修196 热更更新源按代码修订号择优，修复同版本号只看到修193）※",
        "修196【同版本热更按 aiRev 取最新源】：hot 更新器原来只比较 ver（都是 3.2.10），jsDelivr CDN 缓存着旧版修193的 version.json 时会被当成最佳源，导致网络更新一直装回修193。现在 smartHotBestSource 与候选排序在 ver 相同的情况下继续比较 aiRev 代码修订号（smartHotCmpRev），各源日志显示“版本·修xxx”，并优先选择 aiRev 最高的源；同修订再按原顺序逐个源 SHA 校验回退。面板同时显示当前热更版本对应的代码修订号。",
        "※ 3.2.10-hot（修195 黄天给闪记忠向行为、送闪配合认同轮给闪者、去信念引擎参与身份/敌我判断、硬队友与旧排行口径统一）※",
        "修195a【黄天给闪记忠向行为】：smartRecordZhuSkillHelp 记录发生时的历史轮次与轮内用牌序号；身份引擎把【黄天】给闪按真实先后并入 acts151，作为指向主公的 help 行为（第一条即 pro，给闪者归到主忠一方）；不再只是旧账本 base.good 里的一条加分。",
        "修195b【送闪配合认同轮给闪者】：身份引擎判定送闪配合时，除原来的“主公本轮雷击打第三方”，新增“同轮刚通过黄天给主公送闪的人对主公出杀、且主公没掉血也算配合”：张角选雷击目标时伤害尚未结算，不再因为雷击打到给闪者自己而把送闪者判成打主公；必须有同轮黄天给闪记录，反贼不能靠被杀洗白。",
        "修195c【信念引擎退出身份与敌我判断】：smartHistoryCache 的 fanPro68 不再用 smartBeliefFan>=0.6 给攻击者加 pro，只认公开身份或身份引擎已定 fan；smartNeiBalance/smartNeiProfit/盾牌判断/内奸态度里的 smartBelief 全部改为只读身份引擎 smartIdRoleOf，未定按中性 0，不乘后验概率；态度与局势缓存键改跟身份引擎版本走。",
        "修195d【硬队友、旧账本与修140口径统一】：smartIsRankMate 的 hardOnly 硬队友必须身份引擎已定性为同阵营才成立（未定死不再给 +4.00）；smartIsMate 拒绝身份引擎已定 fan/nei；smartHurtMain/smartAtkMain 只认主公本人或身份引擎已定忠臣，不再把打旧排行硬队友算成打主忠；修140 边界改为内奸倾向>2 且 s<=2 就挤出忠位候选。",
        "※ 3.2.10-hot（修194 修复黄天给闪帮主证据、骁果与技能伤害入身份状态机、青囊治疗估值）※",
        "修194a【黄天给闪记帮主证据】：在 noname/get/index.js 幂等包装 huangtian 系技能 content（不改原版 character/shenhua.js），给牌给主公时按实际给牌者记 smartRecordZhuSkillHelp 帮主证据；并补日志解析“张角从某人获得闪/某人将闪交给张角”的兜底，修复黄天给闪被记成张角自己发动、配合主公技与帮主明证为0。",
        "修194b【骁果等技能控制入身份状态机】：smartRecordSkillHit 允许骁果在别人结束阶段发动时不被修165非自己回合守卫拦截，并记录发生顺序；身份引擎 acts151 合并 _smartSkillHits 作为 harmCtrl 行为（对主公/忠→anti、对已定反→pro），无伤害的骁果也能进身份账本。",
        "修194c【技能伤害进入状态机与旧账本】：smartDmgByRound145 缓存键纳入真实伤害条数；日志层按真实发生顺序记录伤害并合并进 acts151（同轮同目标已有用牌伤害不重复），旧账本 smartTraitorParts 改读 actionHistory[].damage 并识别 nocard 技能伤害；贞良等无原牌技能伤害可正常记 pro/anti。行为缓存升到194并清一次旧缓存与旧身份结论重算。",
        "修194d【青囊/结姻治疗不再被未定期望压成0】：smartExpectedTargetAtt163 对青囊/结姻/桃直接沿用原态度；急救红牌≤2 的 -2 扣分只对 att<2 的目标生效，2.5 态度软友军受伤1点仍有正收益，华佗会正常发动青囊救队友。",
        "※ 3.2.10-hot（修193 修复节命给牌未记帮主、送闪配合首次定性、朱雀羽扇打藤甲估值）※",
        "修193a【节命给牌记友好行为】：在 noname/get/index.js 幂等包装 lib.skill.jieming.content（不改原版 character/shenhua.js）：节命给非自己目标实际摸到牌后，向身份引擎行为序列补一条 a=荀彧、t=受益者、k=\"help\" 的友好行为并写缓存版本193；目标为主/忠自动记 pro、为反记 anti，给自己不记，不再依赖旧 helpM 配对。",
        "修193b【送闪配合首次入账归正】：身份引擎扫描 useCard 时，对“杀主公但主公没掉血、且主公本轮对第三方造成伤害”的送闪配合标记事件，首次写行为缓存时直接记为 help（目标主公→pro），不再先记 harm→anti 后再靠旧账本扣回；状态机 s.last/placed/rev 与内奸嫌疑计数逻辑不动。",
        "修193c【朱雀羽扇打藤甲按火杀估价】：get.effect/effect_use 在目标带藤甲、攻击者有朱雀羽扇且使用的是无属性普通杀时，先复制成火属性同牌再走完整估值，绕过修184免疫归零与修180假0比较；raw check 比较加 _smartZhuqueFire193 守卫，zhuque_skill.check 原始普杀/火杀比较保持不变；smartImmuneCard 也识别朱雀羽扇，不再把可转火杀的普杀判成完全免疫。",
        "※ 3.2.10-hot（修192 修复1血弃桃留酒：桃自吃估值与弃牌优先级收口，弃桃快照前移）※",
        "修192a【1血自吃桃】：在 noname/get/index.js 的 get.result() 里给桃的 target_use 包一层窄兜底——原版判0、target=自己、1血受伤、出牌阶段且手牌溢出时恢复原版正常值2；不改 card/standard.js，不影响濒死/救别人/2血以上/未溢出的留桃救主。",
        "修192b【弃牌不弃桃】：在 get.unuseful() 修94块补充：1血受伤时把桃在弃牌排序里压到最低，弃牌阶段先弃酒/杀；只影响选哪张牌弃，不动 get.useful，避免波及其他技能估值。",
        "修192c【弃桃快照前移】：把 smartTaoToss 快照移到 smartNoteDiscard() 开头，修172/173提前返回时也记录弃桃瞬间体力，修掉自检误报“弃牌时并未残血”。",
        "※ 3.2.10-hot（修191 封死回溯旁路：控制牌/桃/帮拆判定区缓存 none 后不再被旧账本回收，OL好施补记帮主证据）※",
        "修191a【控制牌不再回溯】：修183 只让旧账本 H55 跳过了缓存为 none 的伤害牌（harm），漏掉了【顺手牵羊/过河拆桥】等控制牌（harmCtrl）以及桃、帮拆判定区。鲁肃先顺手牵羊身份未定的袁术（缓存 none），后来袁术靠“打未定记忠”被定成忠，旧账本又回头把鲁肃这条顺手算成“打忠1”，鲁肃被定成软反 +2.50，刘备反贼视角把他当同伙发动仁德送桃/闪。现在 H55、T55、J55 都按状态机缓存为 none 的条目等量扣除，旧行为永不按后来身份回算。",
        "修191b【状态机首次定格】：所有行为在第一次评估时即写入最终缓存，不再在 3 轮互证里用后来迭代出的身份改写同一批行为；新一轮计算开始时沿用上一轮身份引擎已确认的忠/反/内作为初始认知，避免冷启动重算时又把旧行为翻案。行为缓存版本升到 184 清一次重算。",
        "修191c【OL好施算帮主】：送牌技能识别从精确匹配改为包含匹配，覆盖 OL 鲁肃的 olhaoshi / olhaoshi_give 等变体；鲁肃给主公 4 张牌现在会正常记入帮主证据（helpM），不再因为技能 id 不在白名单而一条忠向分都没有。"
      ],
      "3.2.9": [
        "※ 3.2.9-hot（修190 热更缓存隔离：清掉旧缓存里的 3.1.13 残留，安卓热更真正生效）※",
        "修190【热更缓存隔离】：真机排查发现 Cache Storage 的 noname-hot-320 里残留着历史 3.1.13 热更包——旧 index.js 后续把 3.2.5~3.2.8 写进旧缓存名，而 APK 的 Service Worker 一直优先返回 noname-hot-320 里的 3.1.13，导致新 APK/新热包都被旧缓存覆盖（更新说明永远弹 3.1.13）。现在热更缓存升到 noname-hot-329（Service Worker 与 index.js 同步），SW 激活和页面启动都会删除 noname-hot-320 / noname-hot-306 等旧缓存，不再沿用被污染的热更缓存；并新增“清除热更”同时清理新旧缓存。",
        "※ 3.2.8-hot（修189 更新说明首弹强制刷新：每个代码修订首次开局必弹一次真实说明）※",
        "修189【版本说明首弹】：修188 已把 3.2.7/3.2.6 说明内嵌进 index.js，但如果上一次已经点开过旧内容的说明弹窗，lib.config.version 已经被写成当前版本号 3.2.7，之后重启/新开一局 showChangeLog 会直接 return，看起来像“还是一样看不到说明”。现在在 noname/get/index.js 接管版本后包装 game.showChangeLog：记录 localStorage.noname_hot_notes_rev（上次已看过说明的代码修订号），只要当前 smartAICodeRev 与它不同，下一次开局强制弹一次更新说明并写入新修订号；同一修订只弹一次，不影响扩展更新说明。同时 3.2.8 内嵌说明包含本版与 3.2.7 的真实内容。"
      ],
      "3.2.8": [
        "※ 3.2.8-hot（修189 更新说明首弹强制刷新：每个代码修订首次开局必弹一次真实说明）※",
        "修189【版本说明首弹】：修188 已把 3.2.7/3.2.6 说明内嵌进 index.js，但如果上一次已经点开过旧内容的说明弹窗，lib.config.version 已经被写成当前版本号 3.2.7，之后重启/新开一局 showChangeLog 会直接 return，看起来像“还是一样看不到说明”。现在在 noname/get/index.js 接管版本后包装 game.showChangeLog：记录 localStorage.noname_hot_notes_rev（上次已看过说明的代码修订号），只要当前 smartAICodeRev 与它不同，下一次开局强制弹一次更新说明并写入新修订号；同一修订只弹一次，不影响扩展更新说明。同时 3.2.8 内嵌说明包含本版与 3.2.7 的真实内容。",
        "※ 3.2.7-hot（修188 更新说明内嵌兜底：安卓 APK 换不掉 update.js 也能显示真实说明）※",
        "修188【版本说明内嵌】：安卓 APK 内置的 game/update.js 不随热更换，lib.changeLog 里没有当前热更版本的说明；修187 从 lib.changeLog 提取不到当前版本块时仍会退回 3.0.83 兜底。现在把最近几版说明直接内嵌在 noname/get/index.js，smartHotBannerLog 在 window.noname_update 和 lib.changeLog 都取不到当前版本块时使用内嵌说明，界面正确显示 3.2.7 与 3.2.6 的真实更新内容。"
      ],
      "3.2.7": [
        "※ 3.2.7-hot（修188 更新说明内嵌兜底：安卓 APK 换不掉 update.js 也能显示真实说明）※",
        "修188【版本说明内嵌】：安卓 APK 内置的 game/update.js 不随热更换，lib.changeLog 里没有当前热更版本的说明；修187 从 lib.changeLog 提取不到当前版本块时仍会退回 3.0.83 兜底。现在把最近几版说明直接内嵌在 noname/get/index.js，smartHotBannerLog 在 window.noname_update 和 lib.changeLog 都取不到当前版本块时使用内嵌说明，界面正确显示 3.2.7 与 3.2.6 的真实更新内容。",
        "※ 3.2.6-hot（修187 修复更新说明显示成占位 + 3.0.83 旧内容）※",
        "修187【更新说明不再丢失】：init 加载 game/update.js 后会把 changeLog 追加进 lib.changeLog 并 delete window.noname_update；等 smartHotTakeover 执行时 smartHotBannerLog() 读不到 window.noname_update，退回写死的 3.0.83 兜底，合并后真正的 3.2.x 说明被挤掉。现在 window.noname_update 不存在时优先从 lib.changeLog 提取当前版本块，取不到再用内嵌说明兜底。",
        "※ 3.2.5-hot（修186 结姻不再资敌：自己残血不扣队友目标分 + 负态度目标最终分压负）※",
        "修186【结姻不再扣队友目标分】：结姻是自己和目标同时回血，不再套用青囊“自己残血先顾自己”的扣分；新增最终分收口，把结姻/青囊对负态度目标以及内奸给主公回血的总分压到 -1，避免自己1血时敌人目标仍靠自愈底分压过队友。"
      ]
    };
  }
  /** 热更自带版本号：APK 里的 game/update.js 换不掉，界面版本与更新说明由这里接管 */
  smartHotBannerVer() {
    // 修170：版本号/更新说明不再写死 3.0.83；优先跟随实际加载到的 update.js，
    // 避免 localStorage 里的热更版本号与文件版本不同步时显示旧版本。
    try {
      const u = window.noname_update;
      if (u && u.version) return String(u.version);
      const hot = get.smartHotVersion();
      if (hot) return String(hot);
    } catch (e) {
    }
    return "3.0.83";
  }
  smartHotBannerLog() {
    try {
      const u = window.noname_update;
      if (u && Array.isArray(u.changeLog) && u.changeLog.length) {
        return u.changeLog.slice();
      }
    } catch (e) {
    }
    // 修187：init 加载 game/update.js 后会把 changeLog 追加进 lib.changeLog，再 delete window.noname_update。
    // 等热更接管 tick 执行时 window.noname_update 已经没了，原逻辑会退回写死的 3.0.83 兜底，
    // 合并时又把当前版本的真正说明挤掉。这里改为从 lib.changeLog 提取当前版本块。
    try {
      const ver = String(get.smartHotBannerVer() || "");
      const all = typeof lib !== "undefined" && lib && Array.isArray(lib.changeLog) ? lib.changeLog : [];
      if (ver && all.length) {
        const isHead = (line) => {
          const t = String(line == null ? "" : line);
          if (t.trim().indexOf("※") !== 0) return false;
          const mv = t.match(/(\d+\.\d+\.\d+)/);
          return !!(mv && mv[1] === ver);
        };
        let start = -1;
        for (let i = 0; i < all.length; i++) {
          if (isHead(all[i])) {
            start = i;
            break;
          }
        }
        if (start >= 0) {
          const block = [String(all[start])];
          for (let j = start + 1; j < all.length; j++) {
            const t = String(all[j] == null ? "" : all[j]);
            if (t.trim().indexOf("※") === 0) break;
            block.push(t);
          }
          if (block.length) return block;
        }
      }
    } catch (e2) {
    }
    // 修188：安卓 APK 里的 game/update.js 换不掉，lib.changeLog 只有内置旧说明，
    // 从 lib.changeLog 按当前版本号提取不到时，用 index.js 内嵌的最近几版说明兜底。
    try {
      const ver188 = String(get.smartHotBannerVer() || "");
      const notes188 = get.smartHotNotes188 ? get.smartHotNotes188() : null;
      if (ver188 && notes188 && Array.isArray(notes188[ver188]) && notes188[ver188].length) {
        return notes188[ver188].slice();
      }
    } catch (e188) {
    }
    return [
	"※ 3.0.83-hot（修150a/b/c：死反登记不再粘旧推断；内亡闸门前置；主内单挑必开打）※",
	"修150a【标潘凤是内却算成反清完】：smartFanDeadTally 的 rec.fan 原来一记上就永不清除——标潘凤(内)活着时被身份引擎定成 fan 记 fan:true，死后公开身份是 nei 仍被算作死反，死反 3+他=4 达配额 → smartFansWiped 误判「反贼已清」。现在阵亡/亮明的人一律以公开身份覆盖 rec.fan。",
	"修150b【内亡不点名被绕过】：_smartNeiSuspectBody 的 wiped 分支里，修143 的 smartRankNei 同步分支写在修144 前面，命中就直接 return——公开内奸已死仍点名（标潘凤局把真反孙权点成内奸）。修144 的 neiDead144 检查提到分支最前。",
	"修150c【内到后面不出手】：smartNeiMayHitZhu 的 hp<4 / 内残血两条闸门写在「只剩主内」判断之前，主 3 血时单挑永远判「不能打主」，内奸对主公恒 4.50，杀/决斗/南蛮全弃。现在先数 thirdAlive<=0，单挑直接返回 true。",
	"※ 3.0.82-hot（修149：拦截全部取消，一切按态度/收益分行动；自己身份可读）※",
	"改【非阵营类拦截也取消】：修148 保留的牌械免疫 −30、青囊/结姻估值覆盖、狂斧自保、借刀目标重算、五谷/桃园的团体牌 −10 拦截、仁德不喂已认定内奸，这次全部关掉（同一个开关 lib.smartHardGateOff148）。现在出牌只认态度/收益算出来的分。",
	"改【可以读自己的身份】：撤回修148 对 smartKnownFoeReachable 的改动，恢复用 player.identity 判断自己是哪边（自己的身份允许读，不读别人的）。",
	"※ 3.0.81-hot（修148：取消硬拦截；内死只看公开翻牌；不读真实身份；AOE 不入证据；忠视角打点；排除法把自己算进去）※",
	"改【取消所有拦截】：用户口径「只要算出来对己方有利就都可以做」。result() 里的主忠保护/救人/打内奸/技能目标/同伙保护/顺拆队友 六个 target 拦截、effect_use() 与 effect() 里的同阵营扣分、AOE 判负、火攻对友军 −100、打内奸守卫、身份未明缓手、出牌层友伤闸门(campGate)、友伤闸门73、有敌人不打路人 全部关闭（lib.smartHardGateOff148=true）。牌械免疫、青囊/结姻估值、狂斧自保保留。",
	"改【内亡不点名】：只看死者公开翻出的身份是不是内（同时扫 game.players 与 game.dead），不用推断；只要翻出来的内还没出现就继续按嫌疑/排除法点名。",
	"改【不读真实身份】：弃攻击牌取证里 smartKnownFoeReachable 原来用 player.identity 判自己是哪边，现在改看他自己公开表现出的立场；还没表过态就不算摆烂。",
	"改【AOE 不入证据】：南蛮/万箭/乱武/乱击一律不算判断依据（半权也取消）：形势账本 useCard/伤害、老账本、身份引擎 H55 三处全部跳过，日志新增「AOE不入证据」。",
	"增【忠臣视角点名打点】：点名打点/点名结果两行除主公视角外，给每个存活忠臣也各打一份。",
	"改【排除法把自己身份算进去】：忠臣视角的忠位名额由 quota−1 改为 quota−2（主公已占一位），不再多留一个忠位把内当忠。",
	"※ 3.0.80-hot（修147：送闪配合不再被身份引擎锚成反）※",
	"修【豁免了还是当反】：3.0.79 手测里郭嘉 4 次送闪配合全部识别（送技能豁免 87 次），张角对他仍是 −4.00（第1轮）/ −8.00（第2轮）/ −5.50（第3轮）/ −5.00（第6轮），第3轮还顺手牵羊了他。原因是修133 只把坏证据 bad 削到 0，身份引擎 smartIdAnchor 仍按旧的「朝主出过杀」证据下负锚点。现在把豁免条数记到 game._smartGift146，引擎下负锚前先核一遍：负面证据全部来自被豁免的送闪配合，就不下负锚（返回 0 交给 base）。日志新增「送闪不锚反」。",
	"※ 3.0.79-hot（修146：送闪配合终于能算出来）※",
	"修【帮主雷击还是被乐进当反针对】：郭嘉(忠) 对张角(主) 出火杀，张角闪后【雷击】打掉孙坚(反) 2 血——自检如实标了「配合：张角闪后发动雷击，不计敌意」，但标乐进对郭嘉仍是 1.60→−5.00，随后【骁果】弃他酒。根因是修133 的送闪配合要求「主公本轮对第三方造成过伤害」，这个判断读 r.damage，而引擎回合记录里根本没有 damage 数组（修145 已确认），于是 comboZhu55 恒 0、豁免恒不触发，日志里「送技能豁免」从上线起一直是 0。现在改读 smartDmgByRound145() 的按轮伤害，配合成立后郭嘉的 bad 1→0，不再被当反。日志新增「配合取数轮」计数。",
	"※ 3.0.78-hot（修145：伤害事件数据源修正 + 影子打点）※",
	"查【借刀归因一直是 0 的真正原因】：引擎每个阶段往 _status.globalHistory 推的回合记录只有 cardMove / custom / useCard / changeHp / everything 五个键，根本没有 damage 数组。get/index.js 里 12 处读 r.damage 的代码读到的永远是 undefined，|| [] 一律空数组——借刀归因、修133 配合判定、修136 离间豁免、修89 技能伤害入账、AOE 半权、身份引擎的伤害证据，这些逻辑从上线起一次都没执行过。伤害事件实际挂在每个玩家的 actionHistory[i].damage（受击方）和 .sourceDamage（攻击方）上。本版先只加数据源 smartDmgByRound145() 与影子计数（伤害事件源 / 伤害源可用 / 扣血事件），不改任何判定；数字核对通过后再逐个接进判定。",
	"※ 3.0.77-hot（修144：内已阵亡时不再把真忠认成内；借刀配对补三档诊断）※",
	"修【反清完后把真忠认成内】：反清完、内已阵亡的局，排除法给不出人（存活非主只剩 1 个，不够 rest.length > need），就落到老兜底——alive.length===1 直接认他是内，或按嫌疑分排行取最高。rpc0403 曹丕局认了真忠 夏侯惇（内 标潘凤已死）、rpc0405 张角局认了真忠 公孙瓒（内 庞统已死）。现在反清完后先判内是否已阵亡（阵亡即亮身份，属公开信息），内死则谁都不认定。",
	"诊断【借刀归因一直是 0】：借刀被迫出牌 936 次、伤害见到却是 0。加三档打点区分：配对遗留（一轮扫完还剩几条）、配对空集（伤害事件来时本轮一条配对都没有）、配对错人（有配对但伤害源不是被借刀者）、配对命中。",
	"※ 3.0.76-hot（修143：反清完后点名结果不再被「定性成忠」的 +4.50 盖掉；两套内奸认定合并成一套）※",
	"修【反清完后三个人对耗到第 120 轮】：rpc0378 里反贼早清完，主 6/6 八张手牌、忠 4/4 九张牌、内 3 血，从第 100 轮起三个人全在摸牌弃牌——主把决斗、万箭齐发、雷杀、酒一张张弃掉。根因：身份引擎把这个「全程只打反、没帮过主」的内奸定性成忠，态度锚点直接给 +4.50（比真忠的 +2.50 还高）；排除法点名在那局触发了 1511 次，每次都被 +4.5 盖回去。现在反完全清空、且这个人正是点名结果时，主忠视角直接压到 −5，不再先过身份引擎的定性锚点；其余情况（反还在、没点名、反侧视角）一概照旧。",
	"修【两套内奸认定各判一套】：老的『弃牌/嫌疑最高者』和新的排除法点名叫两套口径，同一局会各指一个人（rpc0378 老路径指真忠 荆神曹仁、新点名指真内 族荀淑，主的态度被两边来回改）。现在反清完后统一以新点名为准，老路径只在点名给不出人时兜底，smartNeiLock / zhuNei100 / holdFoe 三处跟着一起统一。",
	"诊断【借刀归因一次都没触发】：把借刀那刀拆成『见到』和『还权』两档打点，先确认伤害事件的 source 到底是不是被借刀者，再决定要不要改权重。",
	"※ 3.0.75-hot（修142：借刀杀人的敌意记错人；送闪配合的忠臣被当反；排除法点名换指标）※",
	"修【主还是认错内奸】：左慈(忠) 第7轮 借刀杀人 指向内奸颜良文丑、逼袁术出杀，账本却记成「左慈打袁术(忠)」，主公对左慈 5.70→−5.00；反清完后排除法又按打反分排序，内奸颜良文丑 s=6 高于真忠 5.6 占住忠位，真忠被挤进尾巴点名。现在借刀只登记「谁被谁借刀」，敌意记到发动者与真正被打的人之间（半权，凶手是被逼的），被迫方不进敌意账；日志新增「借刀跳过敌意 / 借刀被迫出牌 / 借刀归因」三条计数。",
	"修【郭嘉帮主发了几次雷击后还是被主乐不思蜀】：朝主公出杀换雷击，自检 3 条全标「配合、不计敌意」，但送闪豁免要求「另有帮主好证据 good>=1」，郭嘉没有别的帮主行为，3 条配合全进了 bad，主公对他恒 −5.00 并贴乐。现在改成「他对主公的负面证据全部来自这类送闪配合」就豁免，反贼砍主公一刀骗雷击仍然洗不白。",
	"修【排除法点名内奸点错人】：反清完后点名原来在「忠位名额之外」的尾巴里按打反分选，装忠的内打反比忠凶就永远点不到他。现在名额法只用来判断内还活着，选谁改按「内奸度＝倾向分×3 ＋ 对主忠侧敌意×1.5」；同时修好倾向分里「打反越多扣越多」的抵扣——抵扣先被打主忠的嫌疑抵消，打我方证据不会再被一堆打反洗掉。日志「点名打点」新增 打忠 / 内奸度 两个量。",
	"※ 3.0.74-hot（修141：反清完后按排除法点名内奸，装忠内也不会拖成死局）※",
	"修【反清完后满血对耗不结束】：3.0.73 首局就撞上——文钦(内) 一路跟着打反（s=3.4、弃牌 0、送牌 0），倾向分 0，修130 的『倾向≥3』点不到他；主忠三人（主 4/4 十二张手牌、忠 4/4、内 4/4）从第 10 轮对耗到第 17 轮，一个都不出手。按用户口径『反全确认后剩下是忠/内』，反清完后忠位名额一填满，多出来的那个人只能是内，现在直接点名，不再等嫌疑分：存活非主人数 > 忠位名额（need）时，取多出来的人（其中倾向分更高的优先）定为内，走 −2.5 放开杀；名额刚好填满（内已死、只剩忠臣）时不动，不会误杀忠。日志新增『排除法点名内』。",
	"※ 3.0.73-hot（修140：内奸点名不再用「打反攻击分」，改用内奸倾向分；忠位不再被高嫌疑者占住）※",
	"修【曹操都跳内救反了，主忠还不杀他】：修130/138 点名读的是排行里的「打反攻击分 s」，可曹操这种纯内整局不打人、只救反，s 恒为 0，于是一路被排进忠位、被 rankSoftMate96 的 Math.max(att+add,0) 抹成 0.00，打内奸守卫 42 次全部空转、『提前点名内』恒 0。现在点名换指标：内奸嫌疑分 ＋ 主动资敌 giftF（送牌给反、桃救反），再减「实打反」的攻击分；候选池也不再限于排行尾巴，改成『存活、非主公、非已确认反』里排掉确证忠（真打过亮明反 / 配合过主公技 / 一直给主忠送牌）和实打反的人。反清完（倾向≥3、领先≥1）与残局反剩 1~2（倾向≥4、领先≥1.5、且看得见反却不打）两档都点名。日志新增『嫌疑点名内 / 内奸挤忠位』两条计数，并新增『点名打点』一行（s / 倾向 / 忠位 / 硬队友）。",
	"修【内奸占住忠位】：高内奸倾向的人不再顶替忠位，顺延给下一位——否则点名出来了也压不动他，态度仍被夹在 0.00。",
	"※ 3.0.72-hot（修136/138：离间逼出的决斗不再算被迫方「打主公」；残局里内奸点名不再等反清完）※",
	"修【主为什么铁索连环黄忠】：离间是貂蝉指定一人「视为对另一人使用决斗」，出牌的是黄忠、主意是貂蝉出的，身份账本却只认 useCard 的 player，于是黄忠被记成「主动打主公」，主公对他 2.70→−4.00→−5.00，第 3 轮铁索连环把最后一个忠臣连上。现在这类技能强制的牌（离间、借刀逼着出的杀）由被迫方豁免；追得到发动者就把这一下记到发动者头上（离间算发动者的损害）；日志新增「强制牌豁免」。",
	"修【忠不打内】：内奸点名原来必须等反清完（fanAlive<=0），剩一个反时主忠整局不出手——关羽手里两杀不打蔡琰、主和李典对他都回到 0.00，打内奸拦截 87 次。现在残局（反剩 1~2）里只要嫌疑分全场最高且领先 ≥1.5、又一再不打看得见的反、且没有帮主送桃的正面账，也点名成内，态度压到 −3.4（够过缓手线、压不过真反 −8）；反清完的清完点名仍是 −5。日志新增「提前点名内」。",
	"※ 3.0.71-hot（修135：内奸态度分支引用越界变量，改成本地取值）※",
	"修【内奸分支整段抛异常】：修134 在内奸态度兜底里直接用了上层 if 块里 let 声明的 hit / soft / dirHit，出了那个块就取不到，一执行就 ReferenceError；顺带发现同处 helpF100 也是同样越界（修101 留下的老问题）。表现为内奸对身份未明者的态度整段失效、日志「内奸还手」恒 0。现在这三项在本段内用 get.smartHitMe / smartSoftHit / smartDirHit 现取，送牌次数也本地重算。",	"※ 3.0.70-hot（修133/134：帮主配合出杀不再记敌意；内奸把「打我」当「打主忠」，会还手）※",
	"修【荀彧帮张角雷击反被认定反】：为触发主公技（雷击等）对主公出的杀，身份账本 H55 照样记「打主公」，叠上帮拆判定区的好证据，主公视角判成「内奸」−5，反手把最后一个忠砍了。现在这类「杀没造成伤害、主公本轮反手打出过伤害」的配合记 combo，只在本人已有帮主好证据时冲抵 bad，反贼砍主公一刀骗雷击洗不白；日志计入「送技能豁免」。",
	"修【内奸看不出谁是反、挨打不还手】：信念层原来只有「他对主公/已知身份者的态度」两条通道，「他打我」这条谁都没有，反贼围砍内奸时后验还是开局均匀；收益层 smartNeiProfit 对身份未明直接返回 0，态度兜底又把 att 清零，于是没有敌人、杀决斗全弃（黄盖局被四个反打死零还手）。现在内视角把「打我」记成打主忠（真掉血 → 反 +1.15，只挨顺拆 → +0.7），收益改按信念 pM/pF 加权，态度里真掉过血压到 −3.0、只挨定向牌 −2.6、挨打没掉血 −1.6；日志新增「内奸还手」。",
	"※ 3.0.69-hot（修132：内奸局势平衡改按「真实还剩多少人」算，不再用信念后验）※",
	"修【太史慈对主用天义该算跳反】：技能证据表只认【骁果】【反间】【离间】【强袭】，【天义】不在里面。天义拼点不掉血，useCard/damage 两个账本都是空的，主公视角等于没看见，再叠上对方一次弃杀的反向取证，主公反而把他当忠（日志：刘备对太史慈 −3.80→+2.50）。现在天义并入技能证据（按对主忠/对反的方向记损害），驱虎按你的口径不再入账。",
	"修【南蛮万箭为什么几乎不放】：AOE 命中估算把「手牌未知」当「他必留杀/闪」，敌命中恒 0、己方命中 1.x，净收益永远 −60/−120（30 局长跑放行 47 / 拦下 4834）。现在只有真看见他手里有这张才当 0.05，未知手牌给 0.30 保底；身份未明的人也不算「没人可打」，按 0.7 权重计入敌命中，闸门同步放到 敌命中≥1.5 / 净收益≥6。",
	"修【内奸开局帮反打主】：内奸视角全场 att≈0 时，主公只值 0.42，火攻藤甲主 的伤害收益直接最高（4 反满编时自毁城墙）。现在主公按「留到单挑的资产」记 +4.5，只有主忠明显领先且主公血厚（smartNeiMayHitZhu 窗口）才放开压；同时反贼数量多于主忠时，打反记为正收益（4 反 3 主忠 就是该帮主忠这边），主忠已经没人时更不再护反。身份未明但后验偏反（≥0.35）给 −0.9/−1.8，避免内奸「全场没敌人」直接弃杀。",
	"修【乐不思蜀总是白弃】：延时锦囊估值只认 smartIsFoe 的目标，态度 −0.2~−0.5 的「身份未明偏负」全被排除，估值恒 −0.50 于是弃掉。现在态度为负即可贴，估值加成上限从 2 提到 3.5。",
	"※ 3.0.67-hot（修129 口径修正：减半只针对「对身份不明的人试探」，身份明确的顺拆/夺牌照旧整条算）※",
	"修【减半口径】：用户口径「对身份不明的人试探（包括技能和顺、拆）才计 0.5，对身份明确的人还是按正常计算」。原来一刀切把【突袭】【巧变】这类技能夺牌全部记 0.5，抽已亮明的反贼/主忠也只算半条，会漏掉真证据。现在按被抽/被顺拆那一方的公开身份判：主公、已亮明、已阵亡公开 ⇒ 整条 1 分；还没分出身份的 ⇒ 0.5，两次才凑够 1 分。群体牌（南蛮/万箭/乱武/乱击）扫到的人仍是波及，照旧半条。",
	"※ 3.0.66-hot（修128/129/130：纵害机械伤害不入账；试探与AOE波及证据减半、两次才算敌；反清完按嫌疑最高锁定内奸、分不明显走平衡）※",
	"修【忠臣王甫打主公】：【纵害】（衰曹节王甫）结算完会让被濒死角色点名的救援者挨 1 点，伤害来源挂在技能持有者身上。点谁去救是濒死那个人的选择，不是王甫的选择——rpc0238 里忠臣王甫因此被记成「主动伤害主公」两次（第1/3轮），会污染主公对他的态度和表忠判定。现在和修126 的埋祸同族处理：父事件名带 zonghai 的技能伤害一律按「技能强制」跳过，不入敌意账。",
	"修【一次夺牌两边判错·试探减半】：用户口径「试探出手的、AOE 波及的仇恨值减低一半，至少出现两次才算敌人」。现在三类证据记 0.5 权：①【突袭】【巧变】这类技能夺牌（抽谁由技能决定，不算主动挑人；12-14 那局张辽抽了大乔和主公，大乔当场把他从 4.75 打到 −4.00 又贴兵粮）；②群体牌（南蛮/万箭/乱武/乱击）扫到的人，包括扫到主公；③群体牌造成的伤害。攻击分/打主次数的判定门槛统一改成 ≥1 分，单次 0.5 不成立。日志新增「试探半权」计数。",
	"修【鲁肃为什么打张飞】：蔡琰(忠) 一张南蛮把主公也扫进去，主公掉 1 血 → 引擎 H55 记满 1 分，把她定成「反」；反贼侧于是把她当 +2.50 的同伙，鲁肃转头砍自己人张飞。现在 AOE 扫出来的伤害只记 0.5，要两次才够 1 分定性。",
	"修【反清完了主为什么不杀内】：反一清完就把「内奸嫌疑最高的那个」定成内并放开杀（态度直接 −5），不再要求所有忠位都有攻击分；没有嫌疑或最高分不明显（并列、领先不到 1 分）时主忠走平衡策略——对内一律 0 分不动手，尽量替主公攒最大优势，内奸自己按收益出手。日志新增「内奸平衡」计数。",
	"※ 3.0.65-hot（修126/127：埋祸逼出来的杀不算敌意；反配额满判敌口径统一；更新说明只留最近两版）※",
	"修【反贼围杀自己人·上】：杨芷的【埋祸】是把打过来的那张杀收进对方武将牌，到对方出牌阶段开始时由引擎逼他把这张杀对杨芷用出去。牌是真牌，修124 的虚拟牌豁免拦不住，账本记 atk、directT 记伤害、自检也记「AI 主动」——rpc0225 里吉本/PE钟会 账上杨芷明明是 +4.50 的队友，却被记成围杀；杨芷反过来把两人从 4.75 掉到 0.00，一局反贼互砍到死。现在账本 useCard／directT／damage 三处都认父事件名 maihuo_effect（事件自带 skill 也认），这类牌按「技能强制」跳过；自检强制名单加入「埋祸」；日志【规则触发】新增「技能强制跳过」计数。",
	"修【反贼围杀自己人·下】：修110「反配额满转敌」判 −3.2 时只认 smartKnowId === 'fan'，可 smartFanUnseen 数「已露面反」时把 smartIsMate 也算进去——同一个人一边被算进反贼配额（unseen 归零），一边又被当成「配额外只能是主忠内」直接 −3.2。rpc0225 该局「反配额满转敌」触发 36 次，吉本/PE钟会/丑牛 三家反对真反贼杨芷就是这么来的。现在两处统一口径：smartIsMate 判成的同伙同样跳过这条。",
	"修【更新说明停在 3.0.59】：smartHotTakeover 里 `lib.version === ver` 那句早退会把「说明合并」一起跳过——热包把 game/update.js 换成当版之后，版本号变了、说明还是好几版前的。现在不再早退：首块说明自动等于当前版本号（banner 没写就补一条「※ x.x.x-hot（本次热更）※」），按版本号去重，界面只显示最近两版。",
	"※ 3.0.64-hot（修124：离间逼出来的虚拟牌不再记成「打主」，主公不再反手打自家忠臣）※",
	"修【张飞为什么对姜维用决斗】：貂蝉(反) 第1轮对张飞(主)、姜维(忠) 发动【离间】，姜维被迫跟主公决斗（日志里是虚拟牌【◈】），主公掉 1 血。敌友自检认得这是「技能强制：离间」，可身份账本 smartTraitorParts 漏了这条豁免——只要 useCard 里有「姜维→主公 决斗」就记 atk，伤害循环再按同一批 useCard 记 dmg，硬证据档直接把张飞对姜维从 5.70 压到 −4.00，孙坚(忠) 对姜维也从 3.80 变 −4.00，第2轮张飞那张决斗估值转正、打自家忠臣。现在账本三处统一按「有没有实体牌」判：useCard 记 atk、directT 建表、damage 记 dmg 都跳过虚拟牌（修35 在 _smartHist 那条链上早就有，只有这个老账本漏了）。修89 的真技能伤害（damage 事件里根本没原牌）照旧入账，不受影响。",
	"※ 3.0.63-hot（修123：主公技认人改到触发点＋剔除制霸）※",
	"※ 3.0.59-hot（修120：直谏不再只认主公一个目标）※",
	"修【张昭只能直谏给主公】：修67 把直谏的送装备门槛卡在「态度 ≥ 1.2」，而主忠队友的对外态度被身份闸门压到 0.00 —— 张昭眼里只剩曹操(+10) 能送。曹操自己回合先装了贯石斧、又吃了一张八卦阵，武器位满了，张昭手里的朱雀羽扇、诸葛连弩就再也送不出去（r20261214-063835，日志里直谏只成功一次）。现在 filterTarget 分两档：态度 ≥ 1.2 照旧；不够 1.2 但行为侧已经判成主忠这边（smartEvidenceSide = M 或引擎定性为忠），并且明确不是反、没打过主公、不在内奸嫌疑名单里的，也允许送装备。",
	"※ 3.0.58-hot（修119：帮主拆判定区不再被记成打主，主公不再杀自家忠臣）※",
	"修【张郃帮主拆了被认成反了】：张郃(忠) 第1轮用【过河拆桥】拆掉孙权(主) 判定区那张【乐不思蜀】——日志的「敌友自检·帮忙」认得这是帮忙，可身份引擎的 H55 只扫牌名和 targets，照样记了一条「打主公」。孙策对张郃的态度 1.20→−4.00，第 2 轮直接一刀杀自家忠臣（r20261214-060642）。现在加了 smartJudgeHelp：顺着 cardMove 里那条 lose 事件的父事件往上认施动者，只有父事件是「过河拆桥/顺手牵羊」的（discardPlayerCard / gainPlayerCard 的发放者就是他本人）才算出帮忙，自然判定过期走判定阶段，不会被误判。帮拆判定区单独进证据表：帮主公拆＝忠证据（口径①「有益的为忠」），帮已分出的忠拆＝忠，帮反拆＝反；敌意账本等量扣掉，日志新增「帮拆判定区」计数。",
	"※ 3.0.57-hot（修118：技能夺牌算直接行动，反贼不再围杀自己人）※",
	"修【反怎么内斗了】：张郃(反) 第1轮把两个阶段都交给【巧变】——先抢孙权(主)、刘备(内) 各一张，再跳出牌阶段移动主公的坐骑。这些动作不出牌、不带伤害，引擎的 H55 只扫 useCard/damage，一条都看不见；旧账本其实记了 dirMain=1，但「反贼认队友」只认打主伤害/技能伤害，不认夺牌。于是张郃在反贼眼里是零证据路人，正好撞上「反配额满转敌」——黄月英、孙尚香、李典 三家反把 1 血的他当 −3.2 的敌人围杀，主忠反而拿 +2.5 保他。现在技能夺牌进入证据链：抢主忠的牌＝反证据、抢已确认反的牌＝忠证据；反贼侧的队友认定和「配额满转敌」豁免也把 dirMain 算进去。日志新增「夺主忠牌」证据来源。",
	"※ 3.0.56-hot（修116：主公够得着却弃攻击牌＝忠，反贼不再被身份未明闸门挡住）※",
	"修【姜维弃了火攻顺手，黄月英为什么不出杀】：3.0.55 的「弃攻击牌＝忠」只在身份明朗、且够得着已认出的敌人时才记分，第1轮全场待定，姜维弃火攻+顺手牵羊一条都没进账，他还是待定；黄月英手里有雷杀，却因为目标「身份未明」吃 −6 缓手闸门，一张没出。现在弃牌阶段单独记账：主公就在攻击范围里、整局一次没打过主公，却把杀/决斗/火攻/拆顺扔进弃牌堆，按口径③算反向判别＝忠（一次 1 分，最多 3 分）。日志新增「弃牌取证」。",
	"※ 3.0.55-hot（身份引擎修114/115：证据改扫公开流水、内奸不再抢忠位、配额不再来回弹）※",
	"修【陆逊为什么要打甘夫人】：陆逊(忠) 第5轮借刀+雷杀打死标甘夫人(忠)，两人态度都被锚成 −8。根因是配额分配会来回推：卧龙(内) 先靠「弃攻击牌」拿了忠位，忠位超编就把标甘夫人溢出改判成反；反侧溢出又把她推回来，同一个人被反复改判（一局「身份溢出改判」32 次）。现在内奸位单独占额、双面人没抢到内位一律先待定，配额一次分完不再回弹。",
	"修【张角有雷击夏侯惇为什么不算内】：3.0.54 的证据走智能账本，而账本对「身份还没公开的人」直接不记账——张角(内)用【雷击】打夏侯惇(忠)、后期连着杀夏侯惇/夏侯渊，主忠一条都没看见，他反而因为打过反贼被算成忠，态度 +4.5，反清完还不能打他。现在引擎自己扫公开流水（谁对谁出杀/锦囊/技能伤害/桃），三类证据三轮互证：第1轮只靠打主公分反、第2轮靠打反分忠、第3轮才看得见打忠。反贼点清后，还有打我方证据的那个人就是内，主忠按 −5 还手。",
	"修【夏侯渊弃桃不吃】：自检报告的「残血却没吃」拿的是终局体力，弃桃那一刻可能满血，属于报告冤枉人。现在弃桃时就地记下当时体力，报告按那一刻判。",
    	"※ 3.0.54-hot（身份定性引擎重做：不再看排行/软队友，只按公开行为七条定性）※",
    	"重做【身份判定】：原来的「软队友 + 排行」推断整套停用，换成单一身份引擎（smartIdEngine）。① 直接对主公：有益＝忠、有害＝反（杀/决斗/火攻/借刀/拆顺乐兵/技能伤害/送牌/桃）；② 对已定性的忠/反行动：打忠＝反、帮忠＝忠，打反＝忠、帮反＝反；③ 该打不打也算反向证据（能杀主却弃攻击牌＝忠、有反不锁反而连不明＝反）；④ 两边都有证据＝内奸嫌疑，反复次数最多的判内；⑤ 反贼点清后剩下的是忠/内，反＋内都齐了剩下的是反；⑥ 推不出的保持待定；⑦ 某边超出配额就按证据条数排序，证据少的溢出算对面。引擎定出来的身份直接作为态度锚点（反 −8、忠 +4.5、内中立 0 且被打可还手），日志新增「身份引擎生效」「身份溢出改判」。",
    	"※ 3.0.53-hot（修109/110/111/112：有敌人不许打路人、反贼配额满就转敌、主动送牌即表内、五谷无懈要真弱）※",
    	"修【主为什么乱杀忠 / 甘夫人一直乱打】：孟获(主) 对 0.00 的颜良文丑用古锭刀收人头、放着两个 −5.50 的反不管；标甘夫人(忠)、曹丕(主) 同样对 0.00 的邓艾出杀。新增「有敌人不打路人」：主忠/反只要场上还有一个态度 ≤−1.5 的真敌人，就不许拿杀/决斗/火攻/借刀/奇诈/惊雷/挑衅去点非敌目标；没有敌人时才允许弃牌或小打。内奸不受此限，锁定集火目标照打。日志新增「有敌人不打路人」。",
    	"修【反都出来了，黄月英为什么不杀张昭 / 陆逊一直摆烂】：反贼配额已经打满（自己 + 已露面的反 = 配比表人数）时，剩下的未知者只可能是主忠内。以前这些人被「排行软队友」夹回 0.00，黄月英手里有杀全弃、陆逊把曹操当路人，弃牌后还被内奸取证记成「弃攻击牌不打人」，反过来被认定成内。现在配额满就直接按敌人处理；另外，谁真打过我或我已确认的同伙（只看掉血账本），谁就是敌人，闸门也放行还手。日志新增「反配额满转敌」「反贼还手」。",
    	"修【华佗救反已经表内了，忠主为什么不杀他】：主动送牌给反贼（仁德/好施/遗计/节命）或用桃/急救把反贼从濒死拉回来，一次就已经公开表内。原来只压到 −2.2，比「身份未明缓手 −2.5」还高，主忠看得见却不敢打；现在一次就压过缓手线（−2.9 起，送得越多越接近死敌档）。五谷/桃园这种全场发牌发血仍然不算，只认主动送牌。",
    	"修【卧龙无解主公什五谷了】：卧龙(忠) 四张看破无懈全砸在一张满血五谷上。五谷的排位加成现在只给已经在掉血的敌人，而且必须真残（1 血 5 分 / 2 血 3 分，门槛 3 分）；桃园门槛 2 分。满血敌人不再因为「排在前三位」就吃无懈。仍然只改分值，不碰 filterTarget。",
    	"※ 3.0.52-hot（修108：五谷/桃园不再一律不出无懈，改为只挡弱的敌人）※",
    	"改【五谷丰登 / 桃园结义 的无懈】：3.0.51 为了止血（主公解自家五谷）把这两张改成「闸门里直接不出」，结果等于一张都不挡了。用户口径：不是不出，是要对弱的敌人出。现在按目标逐个判：桃园只挡欠血的敌人（这次回血就是救他的命），五谷挡残血敌人、以及排在前两三位能先挑牌的敌人（先挑先拿桃先拿闪）；自己人、路人一律不挡；多个弱敌只挑最弱那一个，不连续倒无懈。仍然只改 ai1 的分值，不碰 filterTarget，界面照样能点。日志新增「只无懈弱敌」。",
    	"※ 3.0.51-hot（修107：火攻解禁不再锁界面、主忠不给内奸送牌、无懈不解自家五谷）※",
    	"撤【火攻被锁在手里点不动】：修79 当年为了拦住「火攻打自己人」，直接把 lib.card.huogong.filterTarget 改成「态度 >0 的目标一律返回 false」，等于从合法性层面把这牌锁死——界面里目标全灰、技能转化也出不去。用户口径：任何情况下都不要硬锁界面上的正常出牌，只能在算法里改态度和估值。现在 filterTarget 还原成原版，对友军的判断交给估值层（态度 >0 直接 −100，内奸另有「火攻小打」口子）。日志新增「火攻解禁」。",
    	"修【内奸都跳出来了主还给他送牌】：甘宁(内) 反清后已被认定（嫌疑 4.2），刘备(主) 第6、10轮还在【仁德】给他 2 张 + 1 张。现在主忠【仁德】之前先看内奸嫌疑：已被认定为内、或嫌疑 ≥3.5 的人一律不送，改送给干净的目标（仁德的回血照旧）。日志新增「主忠不给内送牌」。",
    	"修【主公无懈自家忠臣的五谷】：张飞(忠) 开【五谷丰登】，刘备(主) 掏出无懈把它整张解掉，自己人和自己一起少摸一张，白扔一张无懈。五谷/桃园是全场发牌发血，一个无懈只挡一个目标，本来就不值；现在无懈闸门里直接不出（界面照样能点）。",
    	"※ 3.0.50-hot（修106：内奸不再「谁血少打谁」，主忠占优时先护住唯一的反贼）※",
    	"修【内奸见到弱的人就打】：甘宁(内) 那局，主忠还剩 3 人（刘备 5 血、袁术 3 血 9 牌、张飞 4 血），反只剩颜良文丑 1 人，甘宁对他的态度却被压到 −3.50，第 7 轮先【杀】收郭嘉、再用【奇袭】拆颜良文丑，等于亲手把自己最后的盾牌拆了，收完就是 1 内打 3 主忠。原来自检里那条 lastFanShield 只写了「先拆忠臣」，代码却对除主公以外的所有人一律返回 −3.5，反贼被打进敌档。现在按局势分三种人：主公留着（+3）、反贼是盾牌护住（+3，阵营闸门同样拦下）、忠臣才是该拆的人（−3.5）。护谁只按公开信息判：存活人数对局，加上身份后验里「最像反贼的那个（并列也算）」。日志新增「内奸护住残反」。",
    	"※ 3.0.49-hot（修105：顺手拿队友的白银狮子＝免费回血，不再当内斗弃掉）※",
    	"修【魏延该顺庞统的白银狮子却弃牌】：白银狮子离开装备区会回复 1 点体力，队友残血时用顺手/拆桥把它拿走，等于白送队友一口血、防具还落到自己身上，比桃划算。原来「同伙不可顺拆」两道护栏（lib 的 allyGuard 和态度 >0.3 的 stealGuard）一见到自己人就 −20/−30，完全没给这条留口子。魏延(反) 就坐在庞统(反) 旁边、手里有顺手，庞统 3 血见底还自己装上白银狮子，结果顺手被弃，下一轮庞统被袁术一刀打进濒死。现在两道护栏和阵营闸门都认这条：队友、血不满、装备区有白银狮子 → 直接按正收益放行（1 血 9 分、2 血 6 分、其余 3.2 分）。日志新增「顺盾回血」。",
    	"※ 3.0.48-hot（修104：反贼配额满＝剩下全是敌；内奸打主必须有局势理由）※",
    	"修【反贼配额满了还用不出顺手】：贾诩(反) 座7 手里两张顺手，范围内只有伊籍(内、被当队友) 和 大乔(忠、0 分路人)，判定「没有敌人」全部弃掉。贾诩视角姜维/曹操/孙尚香都已公开打主，加上自己正好 4 个反，配额早满，大乔必然不是反。原来修93 拿 smartFansLeft（已知活反数）判断「配额打满」，方向是反的——认出的反越多它越大，满编时反而不触发。新增 smartFanUnseen（配额 − 自己 − 已亮明/行为确认的反 − 已阵亡反），返回 0 时态度压到 −3，阵营闸门也放行。",
    	"修【内奸第1轮直接决斗主公】：伊籍(内) 在 4 反 3 主忠、反贼多一家该压反保主忠的开局，对 3 血主公打【决斗】，主公掉血反贼受益。内奸仍不硬锁，但「打主公」现在必须有理由：局势判定该压主忠（smartNeiSide === M），或主公血厚到能试刀（smartNeiMayHitZhu）；两条都不成立就按放弃打主处理，记「内奸放弃打主」。",
    	"※ 3.0.47-hot（修103：无懈只保自己人，主公不再替反贼解忠臣的火攻）※",
    	"修【主帮反贼无懈火攻】：张辽(忠) 火攻郭嘉(反)，曹操(主) 掏无懈可击把自家忠臣的牌解掉。原版 ai1 只看「受害者态度」的绝对值（<3 就放手），反贼被夹制到 0.00 时一路放行；火攻卡的 ai.wuxie 在态度 0 时乘积也是 0，同样漏判。现在在 _wuxie 的 ai1 最前面加统一闸门：受害方里没有自己人 → 不出（不替敌人买单）；施法者是自家人（自家摩擦/AOE 误伤）→ 不出；自己受害/判定区乐兵闪电/去解别人的无懈 → 交给原逻辑。内奸不拦，仍可自行判断局势。",
    	"【本版起热更清单补上 card/standard.js】：无懈的 AI 决策在这个文件里，之前不在清单里，改了也上不了机。",
    	"※ 3.0.46-hot（修102：桃/急救救反贼＝主动资敌，主忠可以打；反贼互救不再误记为帮反）※",
    	"修【华佗救反、主忠不杀他】：桃/急救把反贼从濒死拉回来只进了内奸嫌疑的软分，没进 giftF 硬证据；而且主忠在反没清完时的阵营闸门只放行已确认反和真打过主忠的人，救反被 −40 压死。现在救反计入 giftF，主忠态度压到 −2.2 起，闸门对 giftF≥1 的人放行。",
    	"修【反贼互救被记成帮反】：反方自己人送牌/回血不再计入 helpF，只有非反方资敌才算。",
    	"※ 3.0.45-hot（修101b：「给反送牌」只认主动送牌，五谷/桃园这种全场发牌不算）※",
    	"修【表内证据口径收紧】：3.0.44 的「帮反」证据里混着五谷丰登、桃园结义这种全场发牌发血，谁先摸牌都可能变。现在拆出 giftF，只认仁德/好施/遗计/节命这种主动把牌塞给反贼；五谷/桃园从 helpF 里剔除，仍由团体牌净收益那条单独管。主忠降档与忠臣不救，都只认 giftF。",
    	"※ 3.0.44-hot（修101：给反贼送过牌＝公开表内，主忠两侧都认，忠臣不再救、不再当队友）※",
    	"修【内奸给反送过牌，忠臣算不出他是内】：鲁肃(内) 给反贼送过牌，主公已经起疑到 7.5，伊籍(忠) 还拿桃把他救回来。原来「送牌给反」只折 −1.5 软分，还被路人弱档抬回正数。现在 helpF≥1 当硬证据：主忠态度压到 −2.2（每多一次再 −0.6），不吃反清前夹制、不吃弱档；忠臣不救给反送过牌的人。",
    	"※ 3.0.43-hot（修100：内奸开局敢出手、反清前主忠不压内不误伤忠、忠不救主公打的人、不帮敌人解乐、火攻放行）※",
    	"修【内奸攥着杀不出】：孙尚香(内) 第1轮有杀、甘宁可打（态度 −3.50）却整回合没出，弃牌时把杀扔掉；鲁肃(内) 第2轮同样空过。根因是「身份未明缓手」：开局四轮里目标价值 final<2、态度又不够负（>−2.5）就直接把牌压成 −6。内奸没有要护的同伙，现在这条对内奸不生效。",
    	"修【主公反没清完就打压内、还把忠当反砍】：孙策(主) 第4/5轮对孙尚香(内) −6.70、第6轮起对刘备(忠) −3.20，随即杀刘备、贴刘备乐。病根一是主忠态度直接吃全场立场分 ×4，二是刘备跟袁术(忠) 互殴被记成 −3.2 硬敌证。现在反没清完时只有真掉血的硬账能压进敌档，其余最多 −1.6；有仁德送主/表忠/同伙记录的人互殴只算摩擦。",
    	"修【忠臣救主公正在打的內奸】：张角(主) 已把鲁肃(内) 点到 1 血，伊籍(忠) 还拿桃救。现在主公已认定（弃牌定案/排行）或本轮打过的人，忠臣不救。",
    	"修【主公帮反解乐】：主公黄忠拆掉张辽(反) 判定区里诸葛亮(忠) 贴的乐。现在拆/顺落在不是自己人头上的乐/兵/闪电一律 −12，拆队友头上的仍然放行。",
    	"修【火攻被阵营闸门锁死】：火攻对主公、或对已确认敌对阵营目标不再吃 −25 硬扣，交给估值层算收益。",
    	"※ 3.0.42-hot（修99：内奸不再被硬锁、疑心目标交给局势判断；自检改为全量扫流水）※",
    	"放开【内奸整局碰不了主公】：删掉两处硬锁——「反贼还在就 Math.max(att,4) 主公先不动」和 smartNeiMayHitZhu 的一票否决（主公血≥4、内奸血>0、偏斜≥0.35）。现在内奸按天平自己给方向：主忠领先（含主公血厚）→ 压主，态度给负分，杀/火攻/拆顺自然选得出来；反贼领先 → 护主。出牌层的「主公守卫 -30」也改成看内奸自己的态度，不再看阈值。",
    	"放开【护忠】：护忠只是把忠臣当盾牌，忠臣残到 1 血、天平又没差太多时，收掉他反而是拉平局势的动作，不再被 +2 锁住。",
    	"唯一保留的边界：主公只剩 1 血、场上还有反贼时不补这一刀——那不是平衡局势，是直接把胜利送给反贼（内奸当场判负），属自利保护，与态度无关。",
    	"修【敌友自检假绿灯】：自检里写的是 `aI !== bI && selfSame(aI,bI)`，可 selfSame 判「同阵营」时反贼是 aI===bI，两个条件互斥，反贼互砍被永久排除在统计外。这就是姜维雷杀华佗那局【敌友自检】仍报 0 条的原因。现在改为按出牌流水全量扫同阵营敌意（AOE 波及、铁索传导、技能强制另有登记，不算主动敌意）。",
    	"※ 3.0.41-hot（修98：反贼不再把忠臣当同伙、真反不再被当敌人；内奸火攻可以点主忠）※",
    	"修【反贼把忠臣认成队友，反手打死自己人】：12-12 23:22 那局姜维(反) 对忠臣鲁肃给出 +3.20，对整局在砍主公的华佗反而 −4.00，一张雷杀把华佗打死。根子是反贼那条 −ev×4 直接拿全场行为倾向分当敌我判定，倾向分一被污染就整体翻转。现在反贼给正分必须有硬证据（打主伤害 / 朝主出过攻击牌 / 技能打主 / 控主 / 拆顺主），没证据最多给 0。",
    	"修【打主忠的人被反贼判成敌人】：反贼的硬事实是「谁在打主忠」。现在只要他公开打过主忠，反贼不许把他判成敌人（下限 +1.5）。",
    	"修【偷主忠牌的人被当主忠】：突袭/巧变/反馈/劫营/奇袭这些技能夺牌从来不进账本（「技能夺牌记敌」一直是死统计 0 次）。那局张辽(内) 突袭主忠 15 次一条没记，账面上只剩「他杀过反贼」，于是反贼把他看成 +1.0 的主忠追着打。现在夺主忠的牌记敌意、夺已亮明反贼的牌记表忠。",
    	"修【内奸的【火攻】对主忠一张都出不去】：火攻原本对态度>0 的目标估值 −100、合法性层也封死，而内奸对主公被硬锁 +4.00、对忠臣 +2.00，于是张辽手里那张火攻整局烂着。现在内奸可以对主忠用火攻（目标 ≥2 血，不补最后一刀），估值按中性 1.0 计。",
    	"※ 3.0.40-hot（修97d：内奸打我方，反没清也要能还手）※",
    	"补【反没清完，内奸打忠臣没人还手】：3.0.39 把内奸认定挪到反清之后，副作用是反还在时内奸可以白打忠臣——没人会还手。现在补一条双向规则：谁正在实打实地打我这边（真掉血，且打我方明显多于打对面），两边都可以还手，态度直接 −3.2、出牌闸门放行。",
    	"口径：只认真掉血的记录（c.hit），顺/拆/乐这类一次性摩擦不算，避免同伙对喷一下就互判死敌；主公的群体牌不算打我方，防止主公一张南蛮全场忠臣记恨。我方判定全用可视行为：主忠侧＝主公之外的「帮主打反的人/已确认同伙」，反贼侧＝「打过主忠的人/已确认同伙」。",
    	"※ 3.0.39-hot（修97c：反没清完不认内；青囊弃牌不再算帮反）※",
    	"修【主公拆忠臣的马】：反贼 4 个还全在（第 4 轮），主忠侧的「内奸」却是按「第 need+1 个打反最凶的人」算出来的——赵云、郭嘉占了两个忠位，第三个打反最凶的华佗就被锁成内奸（态度 −2.50），主公黄忠当场过河拆桥拆了他的绝影。现在内奸认定一律等反贼清完（按公开配额与公开阵亡数算），反还在时主忠只打反。",
    	"修【青囊弃牌被记成帮反】：账本只比 lose/gain 的牌面对象，摸牌阶段摸到别人刚弃进牌堆的同一张牌也会命中。华佗三次青囊弃牌（弃置、并没有送人）被算成 helpF=2，主公据此把他判成内奸。现在只有仁德/好施/遗计/节命这类真的把牌送给反贼，才记帮反。",
    	"※ 3.0.38-hot（修97b：仁德送牌记成帮主；仁德张数重新封顶）※",
    	"修【把牌送进主忠手里不算证据】：账本只认「偷」不认「送」。刘备(内) 第 1 轮仁德给主公孟获、第 2~4 轮连给忠臣邓艾 3+1/2/2 张，反贼侧对他的态度全程 0.00，曹丕手里三张杀够得到的只有他，最后全弃。现在仁德/好施/遗计/节命把牌送进主忠手里，按每张 2.0 记帮主，送满 2 张就是 −5 死敌档，缓手闸门和摩擦上限同步认这条。",
    	"修【仁德一次给太多又回来了】：3.0.36 的 kill 档（「队友凑够伤害能收人」）判得很松，单次放宽到 4 张，刘备 第 2 轮给邓艾 3 张、同一轮再补 1 张。现在单次 ≤2 张、一回合累计 ≤3 张，kill 档不再放宽。",
    	"※ 3.0.37-hot（修97：忠主不再是「不会打人」）※",
    	"修【打主硬证据被「陌生人弱档」抬成正分】：李典、庞德雷杀主公孟获，孟获对他们的态度却是 −1.60 → +1.60，整局一个反都不打；吕布(忠)1 血看着四个反弃杀，同一根因。现在有「打主/打忠」的硬账（真伤害 −5、对主出过攻击牌 −3.2、拆顺乐兵 −1.5）时，一律不许被弱档地板翻正。",
    	"修【对主公出杀被闪掉＝没有证据】：账本只数伤害和控制，孙尚香两轮杀主公（都被闪），公孙瓒(忠)对她的态度从 −6.40 抬到 +0.80，手里两张杀全弃。现在「对主公出过攻击牌」单独成一条证据（含被闪/被无懈/被护驾），并计入反贼排行分。",
    	"修【主忠侧排行账本恒 0】：反贼身份没亮之前，账本里没有一条「针对反贼」的记录，主忠的队友变成了按 seat 排的陌生人，全员吃 0.8/1.6 弱档。改为两步：①反嫌疑人＝对主忠出过攻击牌/造成伤害/贴兵乐的人；②对这些反嫌疑人动过手的，才算帮主打反的忠臣候选。",
    	"修【反贼一张万箭扫自己三个队友】：黄忠(反)第1轮万箭齐发同时打到荀彧/李典/庞德。原来拿「还没暴露的反位名额」当队友数，名额打满后 fanAlly 恒 0，AOE 被当成没有队友可伤。改成数本视角已认领的排行队友。",
    	"修【AOE 净收益把路人算成自己人】：att≈0 的人一律走友军分支，满场路人被当成己方掉血，南蛮净收益恒 −60/−80，主忠一张 AOE 都不敢放。现在 att≈0 按中立计（收益/损失各半权）。",
    	"※ 3.0.36-hot（修96：认队友/认内奸改为按行为排行）※",
    	"修【认队友排行制】：反贼把除自己外针对主忠（伤害×2+控制×1）最强的前 N-1 人当队友，死一个反少一个名额；队友全部确认后，剩下还在打主忠的就是内奸。主忠对称。内奸无固定队友，按局势站边。全程只用牌局可视行为，不读真身份、不读手牌。",
    	"修【反清完两分支】：①有明确内奸→忠主锁定他杀（含致命），不再算态度；②无明确内奸→只打当前最强（血+装备），永远不补最后一刀。不再用态度为正/曾帮主否决内奸（内会装忠）。",
    	"修【拆判定区误记攻击】：用本轮 cardMove 丢掉的延时牌（乐/兵/闪电/伏雷）兜底，从只认主公扩到任意角色，拆判定区不进攻击账本。",
    	"修【统计口径】：审计剔除技能强制虚拟牌；出过进攻牌不再误报空过；自查与友军闸门统一读 smart 态度。",
    	"※ 3.0.35-hot（修95：只用看得见的出牌判敌我）※",
    	"修【主公看不见「杀我忠臣的人」】：袁术两刀砍死郭嘉(忠)、顺手拆赵云、还给主公贴乐，刘备眼里他全程 +4.00，第 4 轮【仁德】送了两张闪。病根在身份账本只把「已公开的反贼」归到反侧，忠臣阵亡公开后仍留在「未知」，杀忠臣这条最硬的跳反证据一直落不进账本。现在身份一旦公开（亮明或阵亡）就按公开身份归档，伤害直接记进主忠侧，主忠视角 −5；有过敌对硬证据的人不再被「表忠」抬回 +4 队友档。",
    	"修【拆主公被判成「还手」】：主公开局一个南蛮，之后谁拆主公都被算成回合内还手而豁免。夏侯惇拆完主公，标乐进眼里他还是 0.00，顺手牵羊转头去顺下家的路人。现在群体牌（南蛮/万箭/乱武/乱击）不再给全场发还手豁免，对主公本尊的进攻也没有「还手」一说。",
    	"修【硬证据被早退闸门吃掉】：打主公的证据原来只在加分段里算，零分的人先被「没线索就原样返回」放走，−5 永远执行不到（3.0.34 六局「打反明证」恒 0、同阵营出手反升到 2.00/局）。现在硬证据提前到闸门之前计算。",
    	"修【主公对忠臣一怒屠城】：曹仁帮主公拆判定区的乐，被记成打主公、直接 −5，孙权连打 9 手把自家忠臣砍了。证据改分级：伤害/技能/杀类 −5，只拆顺乐兵 −1.5。",
    	"修【反贼乱咬】：反贼打反贼会被记成「他打过反」→ 证明他是忠 → 全体再打他，自我放大（孙坚↔夏侯渊 双向从 +4.75 滚到 −5.85，一局互砍 7 手）。现在既没打疼主公、也没打过已亮明反贼、也没帮过主的人，最高只算 −1.5 摩擦 / −2.2 路人，不进 −5 死敌档；反贼出手门槛同步为 −2.2，摩擦不再开打。",
    	"修【反贼把主公当同伙】：主公身份全场公开，结构上不可能是反贼队友。信念普查偶尔把主公算成反，一局里四个反贼对主公同一轮全变 +3.20 保底，反手给主公送无懈。现在同伙认领硬性排除主公。",
    	"日志新增「反贼无明证弃手 / 反贼摩擦熔断」两条计数。",
    	"※ 3.0.34-hot（修94：残血不弃桃、五谷看人无懈）※",
    	"修【反/忠一起摆烂弃杀，态度全 0.00】：那个 8 人局里，黄盖(fan) 两次【杀】主公、顺拆主公、给主公贴乐，蔡琰(忠) 对他的态度只有 −2.00；诸葛亮(忠) 反过来两次杀/决斗黄盖、给黄盖上乐，孟获(fan) 对他也只有 0.00。负分只到 −2.0 这一档，正好卡在「身份未明缓手 −2.5」上面，于是蔡琰手里收益 16.51 的杀、9.06 的决斗连打四轮一次没出，孟获连弃三张杀。",
    	"改法不是调门槛，是把「别人打谁」这种全场可见的行为提成硬证据：主忠视角谁打过主公（杀/决斗/火攻/顺拆/乐兵/技能打主）就按对立面 −5 记；反贼视角谁真打过反贼（表忠记录/护主）就按对立面 −5 记。同理，反贼视角「打过主公」的人按同伙 +3.2 收进队伍。",
    	"缓手闸门同步认这两类证据：有明证的敌人一律不缓手，哪怕态度还没到 −2.5。日志新增「打主明证 / 打反明证」两条计数。",
    	"※ 3.0.30-hot（修89/90/91：技能跳反要入账 + 不偷自己人 + 空过留证据）※",
    	"修【反贼偷反贼（张辽突袭标乐进）】：标乐进(fan)第1轮就用【骁果】弃杀把主公蔡琰打掉 1 血，全场都看见他已经跳反；但技能伤害的 useCard 是空的、damage 事件也不带原牌，修66b「只认自己直接出过的牌」把这条证据整条滤掉，于是张辽(fan)眼里他还是 0.00，【突袭】随手从自己人手里摸走一张牌。现在「不带原牌的伤害」（技能伤害）照旧不算转移/反弹，但会进敌意账本；铁索传导、流离、借刀那类带原牌的仍然排除。日志计数改名「技能伤害入账」。",
    	"修【同伙认领补技能这条】：反贼认队友原来只认「知彼为反」和「打过主公的牌」，技能打主公（骁果/强袭/离间/驱虎）不算，所以跳反的人反而被当成路人。现在技能打过主公也算公开跳反证据，同伙立刻拿到 +3.2 保底，阵营闸门自然拦住偷牌、顺拆、杀。",
    	"修【突袭目标不许是队友】：突袭 AI 直接用 `1 - 态度` 排名，队友态度 0.00 时和路人并列第一。现在同伙一律 −100 出局，阵营纪律优先于收益。",
    	"修【空过留证据】：出牌阶段一张进攻牌没出时，「摆烂」记录里补上「最强目标是誰、当时对他什么态度」，下次再出现曹丕那种攥着杀和顺手弃牌，可以直接看出是被闸门压成负分、还是根本够不到。",
    	"※ 3.0.29-hot（修87 重做：底牌不进态度——身份没公开的人一律从 0 起算）※",
    	"修【反贼对装忠内奸莫名 −1.90】：标乐进那一局，乐进一次没打过反、还在装忠，张角对他的态度却是 −1.90，反四个全亮明也不敢收这个 1 血的「敌人」。根因不是阈值：态度计算里混进了底牌（先按「他是内」扣立场分）。现在除了主公（全场公开）和知彼/亮明/阵亡公开的人，其余人态度一律从 0 起算，只让公开行为加减分；反过来，谁公开帮过主（救主、递牌、无懈保主）就按 −1.8 记成对立面，跟底牌里是忠是内无关。日志新增「反见帮主」计数。",
    	"说明：撤销 3.0.28 的「残血收人豁免」（那是拿阈值盖病根），也撤销「1 血就无条件打」这类特判。",
    	"※ 3.0.28-hot（修88：铁索连环纳入阵营闸门）※",
    	"修【铁索连环精确定位敌人】：文丑局里颜良文丑(忠) 用【铁索连环】连了大乔、蔡琰两个身份未公开的反贼。铁索连人现在走阵营闸门：同伙不连、身份未明（态度 ≥0）不连，只有已能明确判成敌人才连；连不上就重铸，不许拿隐藏身份当雷达。",
    	"※ 3.0.27-hot（修86：内奸按局势站位 + 乐/兵进阵营闸门）※",
    	"修【内奸天然帮主忠】：张昭局里 2 反 2 忠还在时，内奸连着用【固政】把 32 次弃牌还给主忠、手里有杀也不出。现在内奸按存活人数站位：反已清或反比主忠少 → 压主忠（帮反）；反比主忠多 → 压反（帮主忠）；2v2/3v3 主公有体力优势照样压主忠；只有开局 4v4 均势才继续装忠。压的那一边态度扣 2.5，出牌、固政、直谏的目标选择跟着走。只数自己合法知道的身份，不偷看底牌。日志新增「内奸站位压主忠/压反」计数。",
    	"修【忠臣给自己的忠臣贴乐】：袁术(忠) 第18轮对荀彧(忠) 用【乐不思蜀】。修82 的阵营闸门原来只覆盖杀/决斗/火攻/顺/拆/借刀，延时锦囊漏在外面。现在【乐不思蜀】【兵粮寸断】也进闸门：同伙一律拦，反贼清空前也不许贴态度为正的人，只有内奸不受限（该他平衡局势）。",
    	"※ 3.0.26-hot（修85：排除法认定的内奸＝明确目标，主公不再对装忠内奸干瞪眼）※",
    	"修【反贼清完却打不出最后一手】：内奸全程装忠时（曹丕局：曹丕→孙策 恒 +3.00、孙策→曹丕 恒 +1.6~+2.0，一次没咬过主公），修82 的「态度 ≥0 一律弃牌」先把主公按住，修83 的「硬证据」又要求「他打过主/打过已明反/立场 ≤−0.25」，装忠内奸一条都不占——于是反贼全死、内奸都锁定了（第7/8轮「直接认定 曹丕」）、主公就是不出那一刀。现在补一条正式证据：反贼已清 + 全场共识锁定的内奸就是此人 + 其余存活非主者全部能被 hard 判成忠（即「除了他没有别人能是内」），三条同时成立就按明确目标放行，含致命一手；缺一条不放行，避免把忠臣锁成内奸乱杀。日志【规则触发】新增「排除法收内」计数。",
    	"说明：这条只放宽「收人」这一下，反贼没清完时照旧不许碰态度为正的人；排除法没能唯一收窄（比如还有两个说不清的忠位候选）时，仍然只施压不补刀，按你原话「没有明确内奸目标时不能出最后杀人那一手」办。",
    	"※ 3.0.25-hot（修82/83/84：阵营纪律——阵营大于私仇，同伙不互殴，主公不收最后一刀）※",
    	"新【修82 阵营纪律硬闸门】：判敌我从「态度分」改成「阵营」，态度被私仇污染也拦得住。反贼对同伙（已亮明/信念普查像反/打过主公）不得使用杀、决斗、火攻、顺手牵羊、过河拆桥、借刀；主忠对同伙同样禁止，反贼清空前连态度为正的人也不许动；拆/顺队友判定区的乐、兵、闪电仍放行（那是帮忙）。没有合法目标就弃牌，不再拿同伙凑伤害。内奸不受此限，允许没有明确目标时小打一下。",
    	"新【修83 主公不补最后一刀】：反贼没清完，主公/忠臣不打态度为正的人；反贼清完后可以施压、可以平衡局势，但没有「有硬证据的内奸目标」时不许出致命一手（目标残血到这一下会死的杀/决斗/火攻/雷杀全部判死）。",
    	"新【修84 阵营大于私仇】：确认是自己人就给正分保底（反贼同伙 ≥3.2，主忠 ≥2.5/4），同伙砍过我一刀也不再降级成敌人——那两局就是这么坏的：孟获顺手砍张角一下，张角对孟获 4.75 掉到 −1.90，反贼开始内斗。同时收紧「认队友」：信念普查只用来「别打他」，不再用来「给他正分」，避免把华佗(忠)普查成同伙后反手一个无懈可击去保敌人。",
    	"修【日志自检假绿灯】：敌友自检原来要求「目标身份已公开」才算同阵营敌意，可反贼/忠臣的身份直到死亡都不公开，于是反贼互拆、主公杀忠在自检里永远是 0 条（那两局【敌友自检】全绿、流水里全是互殴）。现在照样统计，并区分「当场公开身份」与「靠终局身份回推」两条数。",
    	"※ 3.0.24-hot（修78/79/80 + 身份盲模式：AI 不再先天知道谁忠谁反）※",
    	"新【身份盲模式（实验开关）】：AI 判断敌我不再看「真身份表」，只保留真人本来就知道的两件事——① 主公身份全场公开，② 自己的身份自己知道；其余忠/反/内全靠公开行为推断（谁打过主公、谁护主、谁用顺拆乐兵糊人），没证据就按中立、不主动动手。开：localStorage 写 noname_smart_blind=1 或 lib.config.smartIdentityBlind=true。首版对照跑（r2184–r2186）发现两个问题：把主公也清零后反贼对主公态度恒为 0、没人推主公，局均 23.7 轮收不了场，同阵营顺拆翻 4 倍；本版改为「只留主公+自己」，并让「已经打过主公的人」不再因为一张顺/拆被我方判成敌人。",
    	"修【日志出牌人变成 object HTMLDivElement】：国战双将会把武将牌 DOM 节点塞进流水参数，String(节点) 就是 [object HTMLDivElement]，整条流水认不出出牌人，按名字对身份的敌我审计全被污染（255 局里 39 局中招，早于本轮，不是新回归）。现在按 DOM 文本兜底。",
    	"修【火攻打自己人】：火攻估值是常数 −1.15，本该被态度放大成负分，但只要前面任何一条分支把它改写成 0（看牌/猜花色/已明牌），0 分就不算亏。r1 大乔(内) 对郭嘉(主) 态度 +4.00 却打出火攻就是这么来的。现在估值层对态度>0 的目标判 −100，合法性层 wrap 了 huogong.filterTarget，正态度目标选不到。",
    	"增【出牌候选估值】：导出日志新增一整段，列出最近几组定向牌里每个候选目标当时的态度与最终估值（v>0 才会打）。",
    	"修【同伙互顺】：原版 lib.card.shunshou.ai.result.target 里，态度 > 1 的“自己人”只要判定区没负收益牌就给 0 分、判定区有乐/兵才给 1.5——本来是帮队友解判定。但 0 < 态度 ≤ 1 的“疑似友方”仍按普通收益 1 计算，于是会顺/拆友方的手牌装备，看着就是内斗。现在把同伙护栏从“态度 ≥ 2.5 且无判定牌”收紧为“态度 > 0.3 且无判定牌 → −30”，即对任何正态度的人只允许帮他清判定区，其余一律不碰。原版估值公式本身没有改动，仍然是最底层。",
    	"※ 3.0.22-hot（修76：被判乐跳过出牌阶段的人，弃杀不再算“装忠”）※",
    	"修【主忠互砍·第五类】：弃牌定案（修30）把“本回合一张杀没出、弃牌阶段却扔掉杀”记成摆烂装忠，一次 3 分。但被判【乐不思蜀】的人出牌阶段整个被跳过，杀根本打不出去，弃牌阶段扔杀是规则强制。r2169：TW张宁(忠) 第2轮判定青釭剑♠6 被乐跳过，被迫弃杀×3+诸葛连弩 → 嫌疑 3 → 反贼清完时她成了“全场共识内奸” → 王皑(忠) 按内奸定格把她压到 −2.50 并【火攻】。现在弃牌定案先看出牌阶段是否被跳过（skipList 有 phaseUse），跳过就整阶段不计分。",
    	"※ 3.0.21-hot（修75：拆主公判定区的帮忙不再记成打主公）※",
    	"修【主公杀忠·第四类】：判定区是“现在”的状态，而敌我账本是事后重算的——忠臣第 1 轮帮主公拆掉头上的【乐不思蜀】，拆完判定区就空了，重算时 `t.judging.length` 为 0，这次拆反而被记成“打主公”（dirMain +1）。r2166 就是这样：界虞翻(忠) 拆掉曹叡(主) 的乐，账本记他反水，第 2 轮主公火杀把他烧死。现在补一条判据：主公本轮丢掉过乐/兵/闪电 → 这次拆/顺就算帮忙，不进敌意账本。",
    	"※ 3.0.20-hot（修73：主公/主忠不再砍自己人）※",
    	"修【主公杀忠】：三处漏口。① 出牌层友伤闸门（修53）只拦“态度≥1”，实测张飞(主)对 1 血 0 牌的曹丕(忠)、态度 +0.90 时照样出雷杀——铁索连环把伤害传导给 3 个反贼的收益被算进同一张牌的估值（+8.89 压过打张辽的 +6.63），主公亲手砍死忠臣、还弃光全部手牌。② 内奸嫌疑里的“闪电”证据方向写反了：原来统计的是“把闪电贴给自己”（自保/换牌的常规动作），实测夏侯惇(忠) 贴自己闪电后嫌疑 2.88，主公对他的态度从 5.70 被夹到 −1.60，第 3 轮一刀砍死；现在只统计“把闪电送给主公/主忠方”。③ 主忠之间的弱敌意（−2.0 < 态度 ≤ 0.15）基本是兜底夹钳 foeFloor 的产物，实测玄司马昭(主) 对张怀(忠) 态度 −1.60（嫌疑仅 0.9、没有任何挨打记录）连出雷杀+杀把人打死；现在主忠视角下只要没有“他真打过我/真打过主公”的硬证据，弱敌意一律按友军处理，返回值改硬负（主 −40 / 忠 −20），传导收益再多也翻不回来。真反贼是 −3.8~−9.5 量级、内奸锁定 −2.5，都不受影响。日志新增【友伤闸门拦下】计数。",
    	"※ 3.0.19-hot（修72：补 get.situation，闪电 AI 不再抛错）※",
    	"修【get.situation is not a function】：card/standard.js 的闪电 AI 会调 get.situation()，但这个函数在本分支里从来没定义过，走到“闪电池 + 身份局 + 非内奸目标”这条窄路径就抛 TypeError（报错文件 card/standard.js 第 3091 行，0.18 及以前一直存在）。现在在 noname/get/index.js 里补上：口径与 smartSituation 一致（按身份后验概率分摊主忠/反贼的 material），不做 ±1 夹取、乘 2 让“明显优势”越过调用点 ±1 的门槛，全程 try/catch 兜底返回 0。",
    	"修【热更清单只有 3 项】：smartHotFiles() 一直只列 index.js、card/standard.js、character/standard.js，而实际热包有 9 个 js，于是 shenhua/tw/xianding/jiubian/guozhan/boss 这些文件每次导入都被丢掉 —— 直谏/固政的送牌护栏、武将 AI 改动根本没上过机。现在清单与实际包完全对齐 9 项。",
    	"修【Cache key 硬用 location.origin】：origin 不是 http(s) 时（capacitor:// / ionic:// / file://）拼出来的 key 让 new Request 直接抛“Request url is not HTTP/HTTPS”。现在统一走 smartHotCacheBase()，http(s) 保持原域，非 http 用虚拟域；自检新增“页面 / 缓存域”两行。",
    	"修【苹果端导入热包失败】：iPhone/iPad 的 WKWebView 老版本没有 DecompressionStream，导入 zip 直接报“系统不支持 DecompressionStream，无法解压”。现在自带一份纯 JS 的 inflate 解码（Huffman + LZ77 全手写），没有原生接口时自动走它，两种环境下解出来的字节完全一致；自检行也从“有/无”改成显示当前用的是“原生”还是“JS 兜底”。",
    	"本次包体本身用 store（不压缩）打包，所以即使你机器上还是老代码，这次也能一次装进去；装完之后再有 deflate 压缩包也不怕了。",
    	"修【为主公送技能反被当反贼】：甄宓用杀打张角，本意是让他出闪发动【雷击】打反贼，账本却把“打主公”直接记进 dirMain（铁证），态度压到 −4.50，张角转头就用【雷击】把 2 血的她打倒。现在只要主公是受击反击型（雷击/奸雄/刚烈…）且本轮反手打了别人，这一下就判为“送技能”：不记 dirMain、不记 anti，只记 0.6 表忠分；日志新增“送技能豁免”计数。有前科（已负 1.5 以上）的人不享受。",
    	"修【打暗反不算表忠】：甄宓第 1 轮杀张郃（反贼，未亮明）一分不得，内奸打主公却稳稳扣分，天平单向倾斜。现在按信念给出的反贼概率（≥0.6）折算表忠分，真忠臣开局动手就能被看见。",
    	"修【卖血/反击技能白名单漏新 id】：原来只写裸 id（leiji），张角拿到 xinleiji 时 hasCounter 一律 false，“送闪配合”永远判不出来。已补 xinleiji/xinguidao/releiji/refankui/reganglie 等。",
    	"修【被闪一次就永远不兜底】：soft（朝你扔了杀、被你闪掉）原来一票否决队友兜底，等于扔过一张杀的人再也进不了队友档。现在只有真掉血才否决，被闪那一下本来就在 add 里扣了 0.5。",
    	"※ 3.0.14-hot（修66：敌我判别整体收敛，不再把“替人挨的刀”算到出牌人头上）※",
    	"修【流离/借刀/雷击的伤害算错人】：大乔把杀【流离】给刘备，刘备却记了标乐进的仇，第 3 轮兵粮+雷杀打了已经表忠的内奸。现在伤害必须能对上“他本轮直接对这个人出的那张牌”，流离、借刀、离间、刚烈、雷击、铁索传导一律不计敌意。",
    	"修【队友贴错乐/兵被当成进攻】：张昭给关羽贴了张乐不思蜀（AI 自己的失误），关羽就把他当死敌，一刀砍掉 1 血忠臣。现在同阵营的乐/兵、同阵营 AOE 波及只算“提防”，不进敌意账本。",
    	"修【表忠扛不住一次误伤】：打已亮明反贼的正向权重翻倍（出牌 1.5、实际伤害 2.0）；对方有表忠记录时，误伤你一次只扣 2.5（原来 −5 直接翻脸）。",
    	"修【主忠不该打身份不明的人】：缓手门槛由“态度 −0.5”收紧到 −2.5 且必须有直接敌意证据，内奸嫌疑扣分门槛 1→2；日志新增“转移伤害忽略 / 友方延时控制降级 / 表忠减罚”三个计数。",
    	"热更清单不变（11 项）；3.0.13 已补过 character/shenhua.js，本次正常导入一次即可。"
    ];
  }
  /**
   * 版本接管：只有“热更版本号（localStorage noname_hot_ver）== 本文件自带版本”时才接管，
   * 避免把旧热更说成新版本。接管后 lib.version 与 lib.changeLog 同步换成新版本，
   * 这样开局 showChangeLog 能正常弹“3.0.11 更新内容”。
   * 返回值：true = 已处理（可以停止重试），false = lib 还没就绪（稍后再试）。
   */
  smartHotTakeover() {
    try {
      if (typeof lib === "undefined" || !lib || !lib.version) {
        return false;
      }
      const ver = get.smartHotBannerVer();
      const hot = get.smartHotVersion();
      if (!hot || String(hot) !== ver) {
        return true;
      }
      // 修185：版本号必须和热更包声明的代码修订号对得上才接管，不能只看 localStorage 的版本号。
      // 旧热包没有 aiRev 时 hotRev 为空，仍按原有版本接管；新热包带 aiRev 后一旦加载到旧 JS 就拒绝冒充新版本。
      const hotRev = (() => {
        try {
          return localStorage.getItem("noname_hot_rev") || "";
        } catch (e) {
          return "";
        }
      })();
      const codeRev = String(get.smartAICodeRev || "");
      if (hotRev && codeRev && String(hotRev) !== codeRev) {
        lib.smartHotMismatch = "热更包代码修订 " + hotRev + "，但实际加载的是代码修订 " + codeRev + "（版本号未接管）";
        try {
          console.warn("[热更] " + lib.smartHotMismatch);
        } catch (e) {
        }
        return true;
      }
      lib.smartHotMismatch = "";
      // 修125：这里原来是 `if (lib.version === ver) return true;`——热包把 game/update.js
      // 换成当版之后，lib.version 已经等于 ver，这行早退会连「说明合并」一起跳过，
      // 于是版本号变了、说明还停在好几版前（手机上停在 3.0.59 就是这么来的）；
      // 而 update.js 里的说明在 APK 里又换不掉。现在只写版本号，说明永远按 banner 重建。
      lib.version = ver;
      lib.changeLog = get.smartHotChangeLogMerge(get.smartHotBannerLog());
      return true;
    } catch (e) {
      return true;
    }
  }
  /**
   * 修189：每个代码修订（smartAICodeRev）第一次开局强制弹一次更新说明。
   * 原 showChangeLog 只在 lib.version != lib.config.version 时弹；旧版本错误说明弹过一次后
   * lib.config.version 已经写成当前版本，修复后的说明会被直接 return 掉，用户看起来“还是一样”。
   * 这里包一层：用 localStorage.noname_hot_notes_rev 记录上次看过的代码修订号，不同就临时
   * 把 lib.config.version 清空让原弹窗逻辑正常展示当前 3.2.x 说明并保存版本号。
   * 返回值 true=已经装上（或无需安装）。
   */
  smartHotInstallChangeLogHook() {
    try {
      if (typeof game === "undefined" || !game || typeof game.showChangeLog !== "function") {
        return false;
      }
      if (game._smartHotChangeLogHook) {
        return true;
      }
      if (typeof lib === "undefined" || !lib || !lib.config) {
        return false;
      }
      const orig = game.showChangeLog;
      game.showChangeLog = function () {
        try {
          const rev = String(get.smartAICodeRev || "");
          if (rev) {
            let seen = "";
            try {
              seen = localStorage.getItem("noname_hot_notes_rev") || "";
            } catch (e) {
            }
            if (seen !== rev) {
              const prevVer = lib.config.version;
              lib.config.version = "";
              try {
                return orig.apply(this, arguments);
              } finally {
                try {
                  localStorage.setItem("noname_hot_notes_rev", rev);
                } catch (e2) {
                }
                try {
                  if (!lib.config.version) lib.config.version = prevVer;
                } catch (e3) {
                }
              }
            }
          }
        } catch (e4) {
        }
        return orig.apply(this, arguments);
      };
      game._smartHotChangeLogHook = true;
      return true;
    } catch (e) {
      return false;
    }
  }
  /**
   * 修125：把更新说明压成「版本块」——首块必须是当前版本，按版本号去重，只留最近两版。
   * 块 = 一行「※ x.x.x-hot（…）※」标题 + 紧跟其后的明细行。
   */
  smartHotChangeLogMerge(banner) {
    const ver = String(get.smartHotBannerVer() || "");
    const raw = Array.isArray(banner) ? banner.slice() : [];
    const rest = Array.isArray(lib.changeLog) ? lib.changeLog.slice() : [];
    const blocks = [];
    const push = (line) => {
      const t = String(line == null ? "" : line);
      if (!t) return;
      if (t.indexOf("※") === 0) {
        const mv = t.match(/(\d+\.\d+\.\d+)/);
        blocks.push({ ver: mv ? mv[1] : "", lines: [t] });
      } else if (blocks.length) {
        blocks[blocks.length - 1].lines.push(t);
      } else {
        blocks.push({ ver: "", lines: [t] });
      }
    };
    for (const x of raw) push(x);
    // banner 之外（update.js 带来的旧条目）补在后面，保证最短也有「上一版」可显示
    for (const x of rest) if (raw.indexOf(x) < 0) push(x);
    if (!blocks.length || blocks[0].ver !== ver) {
      blocks.unshift({ ver, lines: ["※ " + ver + "-hot（本次热更）※"] });
    }
    const seen = new Set();
    const picked = [];
    for (const b of blocks) {
      const k = b.ver || b.lines[0];
      if (seen.has(k)) continue;
      seen.add(k);
      picked.push(b);
      if (picked.length >= 2) break;
    }
    const out = [];
    for (const b of picked) out.push.apply(out, b.lines);
    return out.length ? out : ["※ " + ver + "-hot ※"];
  }
  smartHotDefaultSources() {
    // 3.0.97（用户口径）：raw.githubusercontent 经常 Connection reset，把 jsDelivr CDN 放首位；
    // 依次尝试：jsDelivr CDN → GitHub 原始文件 → ghproxy 镜像（国内哪个通就用哪个）
    return [
      "https://cdn.jsdelivr.net/gh/bluecross/noname-hot@main",
      "https://raw.githubusercontent.com/bluecross/noname-hot/main",
      "https://ghproxy.net/https://raw.githubusercontent.com/bluecross/noname-hot/main"
    ];
  }
  smartHotSources() {
    try {
      const s = localStorage.getItem("noname_hot_source");
      if (s) {
        const c = String(s).replace(/\/+$/, "");
        const defs = get.smartHotDefaultSources();
        // 修170：用户存的源如果是默认三源之一，仍保留其余源做兜底（CDN 会缓存旧版本）
        if (defs.indexOf(c) >= 0) {
          return [c].concat(defs.filter((x) => x !== c));
        }
        return [c];
      }
    } catch (e) {
    }
    return get.smartHotDefaultSources();
  }
  smartHotSource() {
    return get.smartHotSources()[0];
  }
  smartHotVersion() {
    try {
      return localStorage.getItem("noname_hot_ver") || "";
    } catch (e) {
      return "";
    }
  }
  smartHotSha(buf) {
    const toHex = (arr) => Array.from(arr).map((b) => b.toString(16).padStart(2, "0")).join("");
    return new Promise((resolve) => {
      try {
        if (typeof crypto !== "undefined" && crypto.subtle && typeof crypto.subtle.digest === "function") {
          crypto.subtle.digest("SHA-256", buf).then((d) => resolve(toHex(new Uint8Array(d))), () => resolve(get.smartHotShaJS(buf)));
          return;
        }
      } catch (e) {
      }
      // 修185：WKWebView / 非安全上下文可能没有 crypto.subtle，用纯 JS 兜底，不能静默跳过校验。
      resolve(get.smartHotShaJS(buf));
    });
  }
  smartHotShaJS(buf) {
    const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const len = u8.length;
    const total = Math.ceil((len + 9) / 64) * 64;
    const data = new Uint8Array(total);
    data.set(u8);
    data[len] = 0x80;
    const dv = new DataView(data.buffer);
    dv.setUint32(total - 8, Math.floor(len / 0x20000000), false);
    dv.setUint32(total - 4, (len << 3) >>> 0, false);
    const w = new Uint32Array(64);
    for (let off = 0; off < total; off += 64) {
      for (let i = 0; i < 16; i++) {
        w[i] = dv.getUint32(off + i * 4, false);
      }
      for (let i = 16; i < 64; i++) {
        const x = w[i - 15], y = w[i - 2];
        const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
        const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g;
        g = f;
        f = e;
        e = (d + t1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0;
      h1 = (h1 + b) >>> 0;
      h2 = (h2 + c) >>> 0;
      h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0;
      h5 = (h5 + f) >>> 0;
      h6 = (h6 + g) >>> 0;
      h7 = (h7 + h) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map((x) => x.toString(16).padStart(8, "0")).join("");
  }
  /** 热更缓存用的 URL 前缀：页面不是 http(s) 时（iOS 本地文件模式）退回虚拟域 */
  smartHotCacheBase() {
    try {
      const o = String(location.origin || "");
      if (/^https?:\/\//i.test(o)) return o.replace(/\/+$/, "");
      const p = String(location.protocol || "");
      if ((p === "http:" || p === "https:") && location.host) return p + "//" + location.host;
    } catch (e) {
    }
    return "https://noname-hot.local";
  }
  /** 修185：先校验清单里的 size + SHA-256，再写原生 Documents 覆盖层；写够 10 个文件才登记版本号 */
  async smartHotWrite(entries, ver, note, codeRev) {
    if (!entries || !entries.length) {
      throw new Error("没有可写入的热更文件");
    }
    // 第一遍全部校验完再落盘，避免校验失败时已经覆盖了半套文件
    const prepared = [];
    for (const it of entries) {
      // 修190：Android 原生 HTTP 的 text 响应会把 CRLF 规范成 LF，而 GitHub 上的文件是 CRLF；
      // 统一把热更文本规范成 LF 再算大小/SHA-256，避免换行被平台改动后校验永远失败。
      const text = String(it.text == null ? "" : it.text).replace(/\r\n?/g, "\n").replace(/\n+$/, "");
      const body = new TextEncoder().encode(text);
      const expectSha = String(it.sha256 || "").toLowerCase();
      if (!/^[0-9a-f]{64}$/.test(expectSha)) {
        throw new Error(it.path + " 缺少有效的 SHA-256 校验值（version.json 不完整）");
      }
      if (it.size && body.length !== Number(it.size)) {
        throw new Error(it.path + " 大小校验不通过（期望 " + it.size + " 字节，实际 " + body.length + " 字节；可能下载到旧文件）");
      }
      const sha = await get.smartHotSha(body);
      if (!sha || sha.toLowerCase() !== expectSha) {
        throw new Error(it.path + " SHA-256 校验不通过（期望 " + expectSha.slice(0, 12) + "…，实际 " + (sha || "无法计算").slice(0, 12) + "…；下载到的不是本版本文件）");
      }
      prepared.push({ it: it, body: body, sha: sha, text: text });
    }
    // 当前打包的 service-worker.js 不读取 noname-hot-329，真正能让下次启动加载新 JS 的只有
    // Android/iOS 壳的 Capacitor Documents 覆盖层。没有它就不能假装更新成功，否则又会变成
    // 「界面 3.2.3、实际旧 get/index.js」。
    const nativeFS = get.smartHotNativeFS();
    if (!nativeFS) {
      throw new Error("当前环境没有原生文件覆盖（仅能写缓存，页面不会读取热更文件）；PC 版请直接替换文件，手机端请检查壳的 Filesystem 插件");
    }
    const manifest = {
      ver: ver || "",
      note: note || "",
      codeRev: String(codeRev || ""),
      at: Date.now(),
      files: prepared.map((x) => ({ path: x.it.path, size: x.body.length, sha256: x.sha }))
    };
    try {
      manifest.native = await get.smartHotWriteDocuments(prepared.map((x) => ({ path: x.it.path, text: x.text })));
    } catch (e) {
      manifest.native = 0;
      manifest.nativeErr = String(e && e.message || e);
    }
    if (Number(manifest.native) !== entries.length) {
      throw new Error("原生文件覆盖失败（成功 " + (manifest.native || 0) + "/" + entries.length + " 个文件" + (manifest.nativeErr ? "：" + manifest.nativeErr : "") + "），热更没有生效");
    }
    // 缓存只作辅助，失败不影响已经成功写进 Documents 的原生覆盖层
    try {
      if (typeof caches !== "undefined") {
        const cache = await caches.open("noname-hot-329");
        for (const x of prepared) {
          const key = get.smartHotCacheBase() + "/" + String(x.it.path).replace(/^\/+/, "");
          await cache.put(new Request(key), new Response(x.body, {
            headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" }
          }));
        }
        await cache.put(new Request(get.smartHotCacheBase() + "/hot-version.json"), new Response(JSON.stringify(manifest), {
          headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
        }));
      }
    } catch (e) {
      manifest.cacheErr = String(e && e.message || e);
    }
    try {
      localStorage.setItem("noname_hot_ver", ver || "");
      if (codeRev) localStorage.setItem("noname_hot_rev", String(codeRev));
      else localStorage.removeItem("noname_hot_rev");
    } catch (e) {
    }
    return manifest;
  }
  async smartHotFromText(files, ver, note, manifest) {
    const metaMap = manifest && typeof manifest === "object" ? (manifest.files && typeof manifest.files === "object" ? manifest.files : manifest) : {};
    const entries = [];
    const missing = [];
    for (const p of get.smartHotFiles()) {
      if (!Object.prototype.hasOwnProperty.call(files || {}, p)) {
        missing.push(p);
        continue;
      }
      const m = metaMap[p];
      let sha256 = "";
      let size = 0;
      if (typeof m === "string") {
        sha256 = m;
      } else if (m && typeof m === "object") {
        sha256 = String(m.sha256 || "");
        size = Number(m.size) || 0;
      }
      sha256 = sha256.toLowerCase();
      if (!/^[0-9a-f]{64}$/.test(sha256)) {
        throw new Error("热更包缺少 " + p + " 的 SHA-256 校验信息（version.json 不完整）");
      }
      entries.push({ path: p, text: files[p], sha256: sha256, size: size });
    }
    if (missing.length) {
      throw new Error("热更包缺少文件：" + missing.join("、"));
    }
    const v = String(ver || "").trim();
    if (!v) {
      throw new Error("热更包缺少版本号（version.json 不完整）");
    }
    const codeRev = manifest && typeof manifest === "object" && manifest.aiRev != null ? String(manifest.aiRev) : "";
    return await get.smartHotWrite(entries, v, note, codeRev);
  }
  smartHotCmpVer(a, b) {
    const pa = String(a || "").split(".").map((x) => parseInt(x, 10) || 0);
    const pb = String(b || "").split(".").map((x) => parseInt(x, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const x = pa[i] || 0, y = pb[i] || 0;
      if (x !== y) return x > y ? 1 : -1;
    }
    return 0;
  }
  /** 修196：同版本号下热更还要比较代码修订号（aiRev），避免 CDN 缓存旧版 193 压过源站新版 195/196。 */
  smartHotCmpRev(a, b) {
    const sa = String(a || "").replace(/[^0-9]/g, "");
    const sb = String(b || "").replace(/[^0-9]/g, "");
    const na = sa ? parseInt(sa, 10) : 0;
    const nb = sb ? parseInt(sb, 10) : 0;
    return na === nb ? 0 : (na > nb ? 1 : -1);
  }
  async smartHotBestSource() {
    const bases = get.smartHotSources();
    const stamp = "?t=" + Date.now();
    const all = [];
    for (const base of bases) {
      try {
        const txt = await get.smartHotReadText(base + "/version.json" + stamp);
        const man = JSON.parse(txt);
        all.push({ base: base, man: man, ver: String(man && man.ver || ""), rev: String(man && man.aiRev != null ? man.aiRev : ""), note: String(man && man.note || "") });
      } catch (e) {
        all.push({ base: base, err: String(e && e.message || e), ver: "", rev: "" });
      }
    }
    let best = null;
    for (const x of all) {
      if (!x.ver) continue;
      if (!best) best = x;
      else {
        const cv = get.smartHotCmpVer(x.ver, best.ver);
        if (cv > 0 || (cv === 0 && get.smartHotCmpRev(x.rev, best.rev) > 0)) best = x;
      }
    }
    if (!best) {
      throw new Error("所有更新源都读不到 version.json：" + all.map((x) => x.base + " " + (x.err || "无版本号")).join("；"));
    }
    return { best: best, all: all };
  }
  /** 从更新源（静态文件站：GitHub/Gitee raw、OSS 都行）拉 version.json + 文件 */
  async smartHotFromURL(base) {
    base = String(base || get.smartHotSource()).replace(/\/+$/, "");
    const stamp = "?t=" + Date.now();
    let man = null;
    try {
      man = JSON.parse(await get.smartHotReadText(base + "/version.json" + stamp));
    } catch (e) {
      throw new Error("读不到 version.json（" + (e && e.message || e) + "）");
    }
    const list = man && man.files && typeof man.files === "object" ? man.files : {};
    const files = {};
    const missing = [];
    for (const p of get.smartHotFiles()) {
      if (!list[p]) {
        missing.push(p);
        continue;
      }
      files[p] = await get.smartHotReadText(base + "/" + p + stamp);
    }
    if (missing.length) {
      throw new Error("version.json 缺少文件清单：" + missing.join("、"));
    }
    return await get.smartHotFromText(files, String(man && man.ver || ""), "url:" + base, man);
  }
  smartHotPurgeOldCaches() {
    try {
      if (get._smartHotPurgeOldCachesStarted) return;
      if (typeof caches === "undefined" || !caches.keys) return;
      get._smartHotPurgeOldCachesStarted = true;
      caches.keys().then((keys) => {
        (keys || []).forEach((k) => {
          if (k !== "noname-hot-329" && String(k).indexOf("noname-hot-") === 0) {
            try { caches.delete(k); } catch (e) {}
          }
        });
      }).catch(() => {});
    } catch (e) {
    }
  }
  async smartHotClear() {
    try {
      await get.smartHotClearDocuments();
    } catch (e) {
    }
    try {
      if (typeof caches !== "undefined") {
        for (const cname of ["noname-hot-329", "noname-hot-320", "noname-hot-306"]) {
          try { await caches.delete(cname); } catch (e) {}
        }
      }
    } catch (e) {
    }
    try {
      localStorage.removeItem("noname_hot_ver");
      localStorage.removeItem("noname_hot_rev");
    } catch (e) {
    }
    return true;
  }
  /** 热更面板：网络更新 / 本地 zip 导入 / 清掉热更回内置 */
  smartHotSay(msg) {
    try {
      const log = document.getElementById("smartHotLog");
      if (log) {
        log.textContent += String(msg) + "\n";
        log.scrollTop = log.scrollHeight;
      }
    } catch (e) {
    }
  }
  /** 面板里的按钮：先抢走触摸事件（游戏在 document 上有全局触摸处理），再自己判一次 tap */
  smartHotTap(node, fn) {
    let done = false;
    const fire = () => {
      if (done) {
        return;
      }
      done = true;
      setTimeout(() => {
        done = false;
      }, 400);
      try {
        const r = fn();
        if (r && typeof r.catch === "function") {
          r.catch((e) => get.smartHotSay("出错：" + (e && e.message || e)));
        }
      } catch (e) {
        get.smartHotSay("出错：" + (e && e.message || e));
      }
    };
    node.addEventListener("touchstart", (e) => {
      e.stopPropagation();
      e.preventDefault();
    }, { passive: false });
    node.addEventListener("touchend", (e) => {
      e.stopPropagation();
      e.preventDefault();
      fire();
    }, { passive: false });
    node.addEventListener("mousedown", (e) => {
      e.stopPropagation();
    });
    node.addEventListener("click", (e) => {
      e.stopPropagation();
      fire();
    });
    return node;
  }
  /** 热更面板：网络更新 / 本地 zip 导入 / 清除热更 / 改源 / 自检 */
  /** 不依赖第三方库的 zip 解压：读中央目录 + DecompressionStream(deflate-raw) */
  /** 读 File 的字节：WKWebView 里 f.arrayBuffer() 偶发返回 0 字节（iCloud 文件未下载/安全作用域没拿到），
   *  再用 FileReader 兜一次；两条都失败才抛错。 */
  async smartHotReadFile(f) {
    let buf = null;
    try {
      buf = await f.arrayBuffer();
    } catch (e0) {
      buf = null;
    }
    if (buf && buf.byteLength > 0) {
      return buf;
    }
    buf = await new Promise((res, rej) => {
      const fr = new FileReader();
      const timer = setTimeout(() => rej(new Error("读取超时（文件可能还没从 iCloud 下载完）")), 20000);
      fr.onload = () => {
        clearTimeout(timer);
        res(fr.result);
      };
      fr.onerror = () => {
        clearTimeout(timer);
        rej(fr.error || new Error("FileReader 读取失败"));
      };
      try {
        fr.readAsArrayBuffer(f);
      } catch (e1) {
        clearTimeout(timer);
        rej(e1);
      }
    });
    return buf;
  }
  /** 纯 JS raw deflate 解压：老 iOS WKWebView 没有 DecompressionStream 时的兜底 */
  smartHotInflateRaw(u8) {
    let pos = 0, bitbuf = 0, bitcnt = 0;
    let out = new Uint8Array(1 << 16);
    let outLen = 0;
    const grow = (n) => {
      if (outLen + n <= out.length) return;
      let cap = out.length;
      while (cap < outLen + n) cap *= 2;
      const nb = new Uint8Array(cap);
      nb.set(out.subarray(0, outLen));
      out = nb;
    };
    const bit = () => {
      while (bitcnt < 1) {
        bitbuf |= (pos < u8.length ? u8[pos] : 0) << bitcnt;
        pos++;
        bitcnt += 8;
      }
      const b = bitbuf & 1;
      bitbuf >>>= 1;
      bitcnt--;
      return b;
    };
    const bits = (n) => {
      let v = 0;
      for (let i = 0; i < n; i++) v |= bit() << i;
      return v;
    };
    const byte = () => {
      bitbuf = 0;
      bitcnt = 0;
      const b = pos < u8.length ? u8[pos] : 0;
      pos++;
      return b;
    };
    const u16 = () => byte() | (byte() << 8);
    const build = (lens) => {
      const count = new Uint16Array(16);
      const offs = new Uint16Array(16);
      for (let i = 0; i < lens.length; i++) count[lens[i]]++;
      count[0] = 0;
      for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1];
      const symbol = new Uint16Array(lens.length);
      for (let s = 0; s < lens.length; s++) if (lens[s]) symbol[offs[lens[s]]++] = s;
      return { count, symbol };
    };
    const decode = (h) => {
      let code = 0, first = 0, index = 0;
      for (let len = 1; len < 16; len++) {
        code |= bit();
        const c = h.count[len];
        if (code - first < c) return h.symbol[index + (code - first)];
        index += c;
        first = (first + c) << 1;
        code <<= 1;
      }
      throw new Error("解压失败：Huffman 码表损坏");
    };
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
    const LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
    const DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    const fixedLit = (() => {
      const l = new Uint8Array(288);
      for (let i = 0; i < 144; i++) l[i] = 8;
      for (let i = 144; i < 256; i++) l[i] = 9;
      for (let i = 256; i < 280; i++) l[i] = 7;
      for (let i = 280; i < 288; i++) l[i] = 8;
      return build(l);
    })();
    const fixedDist = build(new Uint8Array(30).fill(5));
    let last = 0;
    while (!last) {
      last = bit();
      const type = bits(2);
      if (type === 0) {
        const n = u16();
        u16();
        grow(n);
        for (let i = 0; i < n; i++) out[outLen++] = byte();
        continue;
      }
      let litH, distH;
      if (type === 1) {
        litH = fixedLit;
        distH = fixedDist;
      } else if (type === 2) {
        const hlit = bits(5) + 257;
        const hdist = bits(5) + 1;
        const hclen = bits(4) + 4;
        const order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
        const clens = new Uint8Array(19);
        for (let i = 0; i < hclen; i++) clens[order[i]] = bits(3);
        const clH = build(clens);
        const lens = new Uint8Array(hlit + hdist);
        let i = 0;
        while (i < lens.length) {
          const s = decode(clH);
          if (s < 16) {
            lens[i++] = s;
          } else if (s === 16) {
            const prev = i ? lens[i - 1] : 0;
            let rep = 3 + bits(2);
            while (rep-- && i < lens.length) lens[i++] = prev;
          } else if (s === 17) {
            let rep = 3 + bits(3);
            while (rep-- && i < lens.length) lens[i++] = 0;
          } else {
            let rep = 11 + bits(7);
            while (rep-- && i < lens.length) lens[i++] = 0;
          }
        }
        litH = build(lens.subarray(0, hlit));
        distH = build(lens.subarray(hlit, hlit + hdist));
      } else {
        throw new Error("解压失败：非法块类型 3");
      }
      for (;;) {
        const sym = decode(litH);
        if (sym < 256) {
          grow(1);
          out[outLen++] = sym;
          continue;
        }
        if (sym === 256) break;
        const li = sym - 257;
        if (li >= 29) throw new Error("解压失败：非法长度码 " + sym);
        const len = LB[li] + bits(LE[li]);
        const ds = decode(distH);
        if (ds >= 30) throw new Error("解压失败：非法距离码 " + ds);
        const dist = DB[ds] + bits(DE[ds]);
        if (dist > outLen) throw new Error("解压失败：回退越界");
        grow(len);
        let src = outLen - dist;
        for (let k = 0; k < len; k++) out[outLen++] = out[src++];
      }
    }
    return out.subarray(0, outLen);
  }
  /** 有原生 DecompressionStream 就用，没有就走纯 JS 兜底 */
  async smartHotInflate(raw) {
    if (typeof DecompressionStream === "function") {
      try {
        const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
        return new Uint8Array(await new Response(stream).arrayBuffer());
      } catch (e) {
      }
    }
    return get.smartHotInflateRaw(raw);
  }
  async smartHotUnzip(buf) {
    const u8 = new Uint8Array(buf);
    const dv = new DataView(buf);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) {
      throw new Error("不是有效的 zip（找不到目录结尾；只读到 " + u8.length + " 字节" + (u8.length === 0 ? "，文件没读进来" : "") + "）");
    }
    const count = dv.getUint16(eocd + 10, true);
    let off = dv.getUint32(eocd + 16, true);
    const out = {};
    for (let k = 0; k < count; k++) {
      if (dv.getUint32(off, true) !== 0x02014b50) {
        break;
      }
      const method = dv.getUint16(off + 10, true);
      const csize = dv.getUint32(off + 20, true);
      const nlen = dv.getUint16(off + 28, true);
      const elen = dv.getUint16(off + 30, true);
      const clen = dv.getUint16(off + 32, true);
      const lho = dv.getUint32(off + 42, true);
      const name = new TextDecoder().decode(u8.subarray(off + 46, off + 46 + nlen)).replace(/\\/g, "/").replace(/^\.\//, "");
      off += 46 + nlen + elen + clen;
      if (!name || name.endsWith("/")) {
        continue;
      }
      if (dv.getUint32(lho, true) !== 0x04034b50) {
        continue;
      }
      const lnlen = dv.getUint16(lho + 26, true);
      const lelen = dv.getUint16(lho + 28, true);
      const start = lho + 30 + lnlen + lelen;
      const raw = u8.subarray(start, start + csize);
      if (method === 0) {
        out[name] = new TextDecoder().decode(raw);
      } else if (method === 8) {
        out[name] = new TextDecoder().decode(await get.smartHotInflate(raw));
      } else {
        throw new Error("不支持的压缩方式：" + method);
      }
    }
    return out;
  }
  /** 在解出来的文件表里按路径找（容忍 zip 里多一层根目录） */
  smartHotPick(all, path) {
    if (all[path] !== undefined) {
      return all[path];
    }
    for (const k of Object.keys(all)) {
      if (k === path || k.endsWith("/" + path)) {
        return all[k];
      }
    }
    return undefined;
  }
  /** 热更面板：网络更新 / 本地 zip 导入 / 清除热更 / 改源 / 自检 */
  smartHotPanel() {
    const old = document.getElementById("smartHotPanel");
    if (old && old.parentNode) {
      old.parentNode.removeChild(old);
    }
    try {
      const oldSt = document.getElementById("smartHotStyle");
      if (oldSt && oldSt.parentNode) {
        oldSt.parentNode.removeChild(oldSt);
      }
      const st = document.createElement("style");
      st.id = "smartHotStyle";
      st.textContent = "#smartHotPanel div{display:block !important;position:relative !important;box-sizing:border-box !important;transition:none !important}" + "#smartHotPanel div[data-btn]{display:block !important;width:100% !important;margin:0 0 8px 0 !important;padding:12px 14px !important;border-radius:9px !important;" + "font-size:15px !important;line-height:1.2 !important;color:#fff !important;text-align:center !important;background:#333 !important;border:1px solid #5a5a5a !important}" + "#smartHotPanel div[data-btn][data-primary]{background:#2f6fd0 !important;border-color:#3f8cff !important}";
      document.head.appendChild(st);
    } catch (e) {
    }
    const box = document.createElement("div");
    box.id = "smartHotPanel";
    box.style.cssText = "display:block;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483600;" + "box-sizing:border-box;width:420px;max-width:92vw;max-height:84vh;overflow:auto;-webkit-overflow-scrolling:touch;" + "padding:14px 16px 16px;border-radius:12px;background:rgba(18,18,20,.98);color:#e8e8e8;" + "font:14px/1.65 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.75);border:1px solid #4a4a4a;" + "touch-action:manipulation;-webkit-user-select:none;user-select:none";
    box.addEventListener("touchstart", (e) => {
      e.stopPropagation();
    }, { passive: true });
    box.addEventListener("touchend", (e) => {
      e.stopPropagation();
    }, { passive: true });
    const mk = (text, css) => {
      const d = document.createElement("div");
      d.style.cssText = "display:block;position:relative;box-sizing:border-box;transition:none;" + (css || "");
      if (text !== null && text !== undefined) {
        d.textContent = String(text);
      }
      return d;
    };
    const title = mk("AI 热更（不用重装 APK）", "font-size:16px;font-weight:700;margin-bottom:6px");
    box.appendChild(title);
    let cur = "";
    try {
      cur = get.smartHotVersion();
    } catch (e) {
      cur = "";
    }
    let ctrl = false;
    try {
      ctrl = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
    } catch (e) {
      ctrl = false;
    }
    let hasCache = false;
    try {
      hasCache = typeof caches !== "undefined";
    } catch (e) {
      hasCache = false;
    }
    const swErr = (() => {
      try {
        return localStorage.getItem("noname_sw_err") || "";
      } catch (e) {
        return "";
      }
    })();
    let nativeFS = false;
    try {
      nativeFS = !!get.smartHotNativeFS();
    } catch (e) {
      nativeFS = false;
    }
    const takeover = nativeFS ? "已接管（沙盒覆盖层）" : "未接管（热更写不生效）";
    let mismatch = "";
    try {
      if (lib && lib.smartHotMismatch) mismatch = "\n⚠ " + lib.smartHotMismatch;
    } catch (e) {
    }
    let curRevShow = "";
    try { curRevShow = localStorage.getItem("noname_hot_rev") || ""; } catch (e196r) { curRevShow = ""; }
    const info = mk("当前热更版本：" + (cur || "无（用 APK 内置）") + (curRevShow ? "（修" + curRevShow + "）" : "") + "\n实际代码修订：修" + (get.smartAICodeRev || "?") + "\n后台接管：" + takeover + "　缓存：" + (hasCache ? "可用" : "不可用") + "\n页面地址：" + location.origin + "\n更新源：" + get.smartHotSource() + (swErr ? "\nSW 注册错误：" + swErr : "") + mismatch, "white-space:pre-wrap;word-break:break-all;color:#b9c7d6;font-size:12.5px;margin-bottom:10px");
    box.appendChild(info);
    const btn = (text, fn, primary) => {
      const b = mk(text, "display:block;width:100%;margin:0 0 8px 0;padding:12px 14px;border-radius:9px;" + "font-size:15px;line-height:1.2;color:#fff;text-align:center;" + (primary ? "background:#2f6fd0;border:1px solid #3f8cff;" : "background:#333;border:1px solid #5a5a5a;"));
      b.setAttribute("data-btn", "1");
      if (primary) {
        b.setAttribute("data-primary", "1");
      }
      get.smartHotTap(b, fn);
      box.appendChild(b);
      return b;
    };
    btn("从网络更新", async () => {
      try {
        get.smartHotSay("正在检查全部更新源…");
        const pick = await get.smartHotBestSource();
        get.smartHotSay("各源版本：" + pick.all.map((x) => x.base.split("/").slice(-2).join("/") + "=" + (x.ver || "失败") + (x.rev ? "·修" + x.rev : "")).join("　"));
        // 修185：按版本从高到低逐个源尝试；CDN 可能 version.json 是新的、某个 JS 还是旧缓存，
        // SHA 校验失败就换下一个源，不能把混版本文件装上去。
        // 修196：同版本号时按代码修订号 aiRev 从高到低排，CDN 还在缓存修193时优先选源站的修195/196。
        const cands = pick.all.filter((x) => x.ver).sort((a, b) => (get.smartHotCmpVer(b.ver, a.ver) || get.smartHotCmpRev(b.rev, a.rev)));
        let man = null;
        let used = null;
        const errs = [];
        for (const x of cands) {
          try {
            get.smartHotSay("尝试更新源：" + x.base + "（版本 " + x.ver + (x.rev ? "·修" + x.rev : "") + "）");
            man = await get.smartHotFromURL(x.base);
            used = x;
            break;
          } catch (e0) {
            const msg = e0 && e0.message || e0;
            errs.push(x.base + "：" + msg);
            get.smartHotSay("该源未通过：" + msg + "（换下一个源）");
          }
        }
        if (!man) {
          throw new Error("所有更新源都未通过校验：" + errs.join("；"));
        }
        get.smartHotSay("选用更新源：" + used.base + "（版本 " + used.ver + (used.rev ? "·修" + used.rev : "") + "）");
        get.smartHotSay("已写入 " + man.files.length + " 个文件" + (man.ver ? "，版本 " + man.ver : "") + (man.codeRev ? "，代码修订 " + man.codeRev : ""));
        get.smartHotSay("正在重启游戏…");
        setTimeout(() => location.reload(), 900);
      } catch (e) {
        get.smartHotSay("更新失败：" + (e && e.message || e));
      }
    }, true);
    btn("本地 zip 导入", () => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".zip,application/zip,application/octet-stream,*/*";
      input.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0";
      input.onchange = async () => {
        const f = input.files && input.files[0];
        if (!f) {
          get.smartHotSay("没有选到文件");
          return;
        }
        get.smartHotSay("读取 " + f.name + "（" + f.size + " B）…");
        try {
          const buf = await get.smartHotReadFile(f);
          get.smartHotSay("已读入 " + buf.byteLength + " / " + f.size + " B");
          const all = await get.smartHotUnzip(buf);
          const files = {};
          for (const p of get.smartHotFiles()) {
            const v = get.smartHotPick(all, p);
            if (v !== undefined) {
              files[p] = v;
            }
          }
          let ver = "";
          let manObj = null;
          const vt = get.smartHotPick(all, "version.json");
          if (!vt) {
            throw new Error("zip 里缺少 version.json（需要它提供版本号和 SHA-256 校验）");
          }
          try {
            manObj = JSON.parse(vt);
          } catch (e0) {
            throw new Error("zip 里的 version.json 不是有效 JSON");
          }
          ver = String(manObj && manObj.ver || "");
          get.smartHotSay("zip 里找到 " + Object.keys(files).length + "/" + get.smartHotFiles().length + " 个目标文件");
          const man = await get.smartHotFromText(files, ver, "zip", manObj);
          get.smartHotSay("已写入 " + man.files.length + " 个文件" + (ver ? "，版本 " + ver : "") + (man.codeRev ? "，代码修订 " + man.codeRev : ""));
          get.smartHotSay("正在重启游戏…");
          setTimeout(() => location.reload(), 900);
        } catch (e) {
          get.smartHotSay("失败：" + (e && e.message || e));
        }
      };
      document.body.appendChild(input);
      try {
        input.click();
      } catch (e) {
        get.smartHotSay("打不开文件选择器：" + (e && e.message || e));
      }
      get.smartHotSay("等待选择 zip…");
    });
    btn("清除热更", async () => {
      await get.smartHotClear();
      get.smartHotSay("已清掉热更，重启后回内置版本");
      setTimeout(() => location.reload(), 900);
    });
    btn("自检", async () => {
      get.smartHotSay("caches：" + (typeof caches !== "undefined" ? "有" : "无"));
      get.smartHotSay("controller：" + (navigator.serviceWorker && navigator.serviceWorker.controller ? "有" : "无"));
      get.smartHotSay("解压：" + (typeof DecompressionStream === "function" ? "原生" : "JS 兜底"));
      get.smartHotSay("页面：" + location.protocol + "//" + (location.host || "本地文件"));
      get.smartHotSay("缓存域：" + get.smartHotCacheBase());
      for (const base of get.smartHotSources()) {
        try {
          const r = await fetch(base + "/version.json?t=" + Date.now(), { cache: "no-store" });
          get.smartHotSay(base + " → HTTP " + r.status);
        } catch (e) {
          get.smartHotSay(base + " → 失败 " + (e && e.message || e));
        }
      }
    });
    btn("改更新源", () => {
      const v = window.prompt("更新源根地址（放 version.json 的目录）", get.smartHotSource());
      if (v) {
        try {
          localStorage.setItem("noname_hot_source", String(v).replace(/\/+$/, ""));
        } catch (e) {
        }
        get.smartHotSay("已保存：" + get.smartHotSource());
      }
    });
    const log = mk("", "white-space:pre-wrap;color:#8ee08e;font-size:12.5px;min-height:2.2em;max-height:26vh;" + "overflow:auto;-webkit-overflow-scrolling:touch;border-top:1px solid #3a3a3a;padding-top:6px;margin-bottom:10px");
    log.id = "smartHotLog";
    box.appendChild(log);
    btn("关闭", () => {
      if (box.parentNode) {
        box.parentNode.removeChild(box);
      }
    });
    document.body.appendChild(box);
  }
  /**
   * 生成对战日志文本（敌友判定记录 + 玩家快照 + 最近若干轮的出牌/伤害）。
   */
  smartExportLog() {
    const now = /* @__PURE__ */ new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const filename = `无名杀AI日志-${stamp}.txt`;
    const name = (p) => {
      if (!p) return "?";
      try {
        return get.translation(p) || p.name || "?";
      } catch (e) {
        return p && p.name || "?";
      }
    };
    const cardName = (c) => {
      if (!c) return "?";
      try {
        return get.translation(c) || c.name || "?";
      } catch (e) {
        return c && c.name || "?";
      }
    };
    const lines = [];
    let verTag = "?";
    try {
      verTag = lib && lib.version || typeof window !== "undefined" && window.noname_update && window.noname_update.version || lib.noname_update && lib.noname_update.version || "?";
    } catch (e) {
    }
    let revTag = "?";
    let mismatchTag = "";
    try {
      revTag = get.smartAICodeRev || "?";
      if (lib && lib.smartHotMismatch) mismatchTag = " ⚠" + lib.smartHotMismatch;
    } catch (e) {
    }
    lines.push("【无名杀 AI 对战日志】" + verTag + " · AI代码修订" + revTag + mismatchTag);
    lines.push("时间：" + now.toLocaleString());
    lines.push("模式：" + (lib.config && lib.config.mode || "-") + "　当前轮次：" + (game && game.roundNumber || 0));
    let sit = 0;
    try {
      sit = get.smartSituation(game.me);
    } catch (e) {
    }
    lines.push(`局势值：${sit.toFixed(2)}（>0 主忠占优，<0 反贼占优，0≈均势）`);
    if (get.smartBlind && get.smartBlind()) lines.push("身份盲模式：开（基底只留主公+自己，其余全靠公开行为证据）");
    lines.push("");
    lines.push("【玩家快照】（身份仅日志可见）");
    const ps = (game && game.players || []).concat(game && game.dead || []).sort((a, b) => {
      const sa = typeof a.seatNum === "number" ? a.seatNum : 999;
      const sb = typeof b.seatNum === "number" ? b.seatNum : 999;
      return sa - sb;
    });
    let lAlive = 0, lTotal = 0, rAlive = 0, rTotal = 0;
    for (const p of ps) {
      const alive = typeof p.isAlive === "function" ? p.isAlive() : p.hp > 0;
      if (p.identity === "zhu" || p.identity === "zhong") {
        lTotal++;
        if (alive) lAlive++;
      }
      if (p.identity === "fan") {
        rTotal++;
        if (alive) rAlive++;
      }
    }
    lines.push(`主忠存活 ${lAlive}/${lTotal}　反贼存活 ${rAlive}/${rTotal}`);
    ps.forEach((p, i) => {
      const alive = typeof p.isAlive === "function" ? p.isAlive() : p.hp > 0;
      let hand = "";
      try {
        hand = (p.getCards("h") || []).map(cardName).join("、");
      } catch (e) {
        hand = "";
      }
      let score = 0, helper = 0;
      try {
        score = get.smartTraitorScore(p);
      } catch (e) {
      }
      try {
        helper = p.identity === "nei" ? get.smartHelperScore(p) : 0;
      } catch (e) {
      }
      const seat = typeof p.seatNum === "number" ? p.seatNum : i + 1;
      lines.push(`座位${seat}　${name(p)}（${p.identity || "-"}）　${alive ? "活" : "死"}　血${p.hp}/${p.maxHp}　手牌${p.getCards ? p.getCards("h").length : 0}张${hand ? "：" + hand : ""}　嫌疑${score}　可借力${helper}`);
    });
    lines.push("");
    const dbg = typeof _status !== "undefined" && _status.smartDebug || { items: [], events: [] };
    lines.push(`【敌友态度改动记录】共 ${(dbg.items || []).length} 条（同轮同对只留最后一次；base→result，base 为 AI 原始态度）`);
    const items = (dbg.items || []).slice().sort((a, b) => a.round - b.round);
    let lastRound = -1;
    for (const it of items) {
      if (it.round !== lastRound) {
        lines.push(`—— 第 ${it.round} 轮 ——`);
        lastRound = it.round;
      }
      lines.push(`  ${it.from}(${it.fromId}) → ${it.to}(${it.toId})：${it.base.toFixed(2)} → ${it.result.toFixed(2)}　[局势${it.sit} 嫌疑${it.score} 可借力${it.helper}]`);
    }
    lines.push("");
    const evAll = dbg.events || [];
    const evIdle = evAll.filter((ev) => ev.type !== "内奸证据" && ev.type !== "内奸认定" && ev.type !== "内奸锁定");
    const evNei = evAll.filter((ev) => ev.type === "内奸证据");
    lines.push(`【摆烂行为记录】共 ${evIdle.length} 条`);
    for (const ev of evIdle.slice().sort((a, b) => a.round - b.round)) {
      lines.push(`  第${ev.round}轮 ${ev.who}(${ev.id}) ${ev.type}：${ev.detail}`);
    }
    try {
      const rows = [];
      for (const p of game && game.players || []) {
        if (!p || p === game.zhu) continue;
        if (typeof p.isAlive === "function" && !p.isAlive()) continue;
        const t = p.storage && p.storage.smartToss;
        const pts = t && t.pts || 0;
        if (pts > 0) rows.push({ who: (get.translation(p) || p.name || "").replace(/<[^>]+>/g, ""), pts: pts, reason: t.reason || "" });
      }
      rows.sort((a, b) => b.pts - a.pts);
      let wipedWho = null, wipedOn = false;
      try {
        const vw = game.zhu || game.me || null;
        wipedOn = !!(vw && get.smartFansWiped(vw));
        if (wipedOn) {
          wipedWho = get.smartNeiSuspect(vw);
          // 修85-日志：疑犯排行走的是"逐人算嫌疑"，遇到并列就报"暂无人可定"；
          // 而认定走的是 smartNeiLock 的共识锁。两处口径不一致时（曹丕局：
          // 认定记录写"直接认定 曹丕"、排行却写"暂无人可定"），以锁定为准，避免自相矛盾。
          if (!wipedWho) {
            let lk = null;
            try {
              lk = game._smartNeiLock || null;
              if (!lk || !lk.who) {
                void get.smartNeiLock();
                lk = game._smartNeiLock || null;
              }
            } catch (e) {
              lk = null;
            }
            if (lk && lk.who) wipedWho = lk.who;
          }
        }
      } catch (e) {
        wipedWho = null;
      }
      lines.push("");
      // 修201（用户口径）：取消内奸嫌疑排行榜/双面候选，只输出身份引擎维护的唯一当前内奸。
      try {
        const engLog = (typeof get.smartIdEngine === "function" ? get.smartIdEngine() : null) || game._smartIdEng || null;
        const neiLog = engLog && engLog.nei ? engLog.nei : null;
        if (neiLog) {
          const nKeyLog = get.smartIdKey(neiLog);
          const nRevLog = (engLog && engLog.rev166 && engLog.rev166[nKeyLog]) || 0;
          const nNameLog = (get.translation(neiLog) || neiLog.name || "").replace(/<[^>]+>/g, "");
          lines.push(`【当前内奸】${nNameLog}${nRevLog ? "（逆转" + nRevLog + "次）" : ""}`);
        } else {
          lines.push("【当前内奸】暂无");
        }
      } catch (eLog201) {
        lines.push("【当前内奸】暂无");
      }
      // 修140 打点：把"点名"用的三个量摊开——s（打反攻击分）、倾向分、忠位/硬队友状态。
      // 只读，不改变任何判定。长跑里看这一行就能判断阈值要不要再调。
      try {
        // 修148（用户口径⑤）：主公视角 + 每个存活忠臣视角，各打一行「点名打点」和「点名结果」。
        const emitDian148 = (vw148, tag148, isZhu148) => {
          if (!vw148) return;
          const rv148 = get.smartRankView96(vw148);
          if (!rv148) return;
          let sc148 = {};
          try {
            const r148 = get.smartRank96(get.smartSideOf(vw148));
            sc148 = (r148 && r148.scores) || {};
          } catch (e148) {
            sc148 = {};
          }
          const seg148 = [];
          const pool148 = (game.players || []).slice(0, 8);
          for (const xp of pool148) {
            if (!xp || xp === vw148) continue;
            const x = { p: xp, s: sc148[xp.playerid || xp.name] || 0 };
            const nm = (get.translation(x.p) || x.p.name || "").replace(/<[^>]+>/g, "");
            const mi = rv148.mates.indexOf(x.p);
            let hm148 = false;
            try {
              hm148 = !!get.smartIsMate(vw148, x.p, true);
            } catch (e148) {
              hm148 = false;
            }
            let ln148 = 0;
            try {
              ln148 = get.smartNeiLean(x.p, vw148) || 0;
            } catch (e148) {
              ln148 = 0;
            }
            let hit148 = 0;
            try {
              hit148 = get.smartHitMainSide142(x.p, vw148) || 0;
            } catch (e148) {
              hit148 = 0;
            }
            const deg148 = Math.round((ln148 * 3 + hit148 * 1.5) * 100) / 100;
            seg148.push(nm + " s=" + (Math.round((x.s || 0) * 100) / 100) +
              " 倾向=" + ln148 + " 打忠=" + hit148 + " 内奸度=" + deg148 +
              (mi >= 0 ? " 忠位" + (rv148.mateConfirmed[mi] ? "已确认" : "未确认") : "") +
              (hm148 ? " 硬队友" : ""));
          }
          lines.push("  点名打点（" + tag148 + (isZhu148 ? "视角" : "") + "）：" + seg148.join("｜"));
          const nm148 = rv148.nei ? ((get.translation(rv148.nei) || rv148.nei.name || "").replace(/<[^>]+>/g, "")) : "";
          lines.push("  身份点名结果" + (isZhu148 ? "：" : "（" + tag148 + "）：") + (rv148.nei ? nm148 + "（当前内奸）" : "暂无当前内奸") +
            "、反存活 " + (rv148.fanAlive != null ? rv148.fanAlive : "?") + "、need=" + (rv148.need != null ? rv148.need : "?"));
        };
        const vw140 = game.zhu || (game.players || [])[0];
        if (vw140) {
          emitDian148(vw140, "主公", true);
          for (const zh148 of (game.players || [])) {
            if (!zh148 || zh148 === vw140) continue;
            if (typeof zh148.isAlive === "function" && !zh148.isAlive()) continue;
            const id148 = zh148.identity;
            if (id148 !== "zhong" && id148 !== "mingzhong") continue;
            try {
              const zn148 = (get.translation(zh148) || zh148.name || "").replace(/<[^>]+>/g, "");
              emitDian148(zh148, "忠臣" + zn148, false);
            } catch (e148) {
            }
          }
        }
      } catch (e) {
      }
      const ts = _status.smartDebug && _status.smartDebug.toss;
      if (ts) lines.push(`  弃牌取证：检查 ${ts.checked || 0} 次 / 未明朗 ${ts.unclear || 0} / 无敌人 ${ts.foe || 0} / 已明反 ${ts.fan || 0} / 非关键牌 ${ts.nocat || 0} / 记分 ${ts.pts || 0}`);
      try {
        const tmSum = (game.players || []).concat(game.dead || []).reduce((a, q) => a + (((q && q.storage && q.storage.smartTossMain && q.storage.smartTossMain.hits) || 0)), 0);
        if (tmSum > 0) lines.push(`  反向取证：主公够得着却弃攻击牌 ${tmSum} 次（按口径③计入忠向证据）`);
      } catch (e) {
      }
    } catch (e) {
    }
    const evWipe = evAll.filter((ev) => ev.type === "内奸认定" || ev.type === "内奸锁定");
    if (evWipe.length) {
      lines.push("");
      lines.push(`【内奸认定记录】共 ${evWipe.length} 条`);
      for (const ev of evWipe.slice().sort((a, b) => a.round - b.round)) {
        lines.push(`  第${ev.round}轮 ${ev.who}：${ev.detail}`);
      }
    }
    if (evNei.length) {
      lines.push("");
      lines.push(`【内奸证据记录】共 ${evNei.length} 条`);
      for (const ev of evNei.slice().sort((a, b) => a.round - b.round)) {
        lines.push(`  第${ev.round}轮 ${ev.who}(${ev.id}) 对 ${ev.detail}`);
      }
    }
    lines.push("");
    const cu = _status.smartCardUse;
    if (cu) {
      lines.push(`【记牌调用】共 ${cu.total || 0} 次：出牌概率 ${cu.odds || 0} / 张数估计 ${cu.estimate || 0} / 逼杀估值 ${cu.forcedSha || 0} / 明牌查询 ${cu.knownQuery || 0}（有牌 ${cu.knownHit || 0}）`);
      const ctxs = Object.keys(cu.ctx || {}).map((k) => [k, cu.ctx[k]]).sort((a, b) => b[1] - a[1]).slice(0, 12);
      if (ctxs.length) lines.push("  按触发场景：" + ctxs.map(([k, v]) => k + "=" + v).join("　"));
      lines.push("");
    }
    const su = game && game._smartSkillUse;
    if (su) {
      const rows = Object.keys(su).map((k) => [k, su[k]]).sort((a, b) => b[1].n - a[1].n);
      const total = rows.reduce((a, b) => a + b[1].n, 0);
      lines.push(`【技能使用统计】共 ${total} 次 / ${rows.length} 个技能，按发动次数排序：`);
      const idMap = {};
      for (const p of (game.players || []).concat(game.dead || [])) {
        if (!p) continue;
        const nm = (get.translation(p) || p.name || "").replace(/<[^>]+>/g, "");
        if (nm) idMap[nm] = p.identity || "?";
      }
      const CAMPNAME = { M: "主忠", F: "反贼", N: "内奸", "?": "未明", S: "自己" };
      const campOf = (id) => id === "zhu" || id === "zhong" ? "M" : id === "fan" ? "F" : id === "nei" ? "N" : "?";
      for (const [k, r] of rows.slice(0, 25)) {
        const domId = Object.keys(r.by || {}).sort((a, b) => r.by[b] - r.by[a])[0] || "?";
        const domCamp = campOf(domId);
        const to = {}, pairs = {};
        for (const nm in r.tn || {}) {
          const cnt = r.tn[nm];
          let camp = "S";
          if (nm !== "<自己>") {
            camp = campOf(idMap[nm]);
          }
          to[camp] = (to[camp] || 0) + cnt;
          const pk = domCamp + ">" + camp;
          pairs[pk] = (pairs[pk] || 0) + cnt;
        }
        const toS = ["M", "F", "N", "?", "S"].filter((c) => to[c]).map((c) => CAMPNAME[c] + to[c]).join("/");
        const pr = Object.keys(pairs).sort((a, b) => pairs[b] - pairs[a]).slice(0, 5).map((p) => p.split(">").map((x) => CAMPNAME[x]).join(">") + ":" + Math.round(pairs[p])).join(" ");
        lines.push(`  ${k} ×${r.n}　目标：${toS}${pr ? "　" + pr : ""}`);
      }
      lines.push("");
    }
    const trickDisc = (dbg.trickDisc || []).slice().sort((a, b) => a.round - b.round);
    lines.push(`【集智自检】集智武将弃掉进攻锦囊 ${trickDisc.length} 条（有敌人可打却弃掉＝估值偏低）`);
    for (const td of trickDisc) lines.push(`  第${td.round}轮 ${td.who}(${td.id}) 弃置 ${td.cards}`);
    const waste = (dbg.wasteDisc || []).slice().sort((a, b) => a.round - b.round);
    const wasteBad = waste.filter((w) => w.badv).length;
    lines.push(`【弃牌自检】强牌烂在手里被弃置 ${waste.length} 条，其中"有目标却没出"可疑 ${wasteBad} 条（其余是没有合法目标/响应牌，属正常）`);
    for (const w of waste) lines.push(`  第${w.round}轮 ${w.who}(${w.id}) 弃置 ${w.cards}（${w.why}）`);
    lines.push("");
    const undoLog = (dbg.undoLog || []).slice().sort((a, b) => a.round - b.round);
    const undoBad = undoLog.filter((u) => !u.ok);
    lines.push(`【反悔自检】反悔 ${undoLog.length} 次，撤回后异常 ${undoBad.length} 次（手牌数/牌堆/重复牌/体力对不上）`);
    for (const u of undoLog) lines.push(`  第${u.round}轮 ${u.who}(${u.id}) 撤回【${u.what}】：手牌 ${u.hand}、牌堆 ${u.pile}、体力 ${u.hp}${u.ghosts ? "（残留动画牌 " + u.ghosts + "）" : ""}${u.ok ? "" : "　异常：" + u.problems}`);
    lines.push("");
    lines.push("");
    const rendeList = (dbg.rende || []).slice().sort((a, b) => a.round - b.round);
    const rendeBad = rendeList.filter((r) => r.n > 2);
    const rendeWhy = rendeBad.filter((r) => r.why);
    const rendePlain = rendeBad.filter((r) => !r.why);
    const rendeRound = {};
    for (const r of rendeList) {
      const k = (r.who || "?") + "#" + (r.round || 0);
      if (!rendeRound[k]) rendeRound[k] = { n: 0, need: false, healed: false };
      rendeRound[k].n += r.n || 0;
      if (r.need) rendeRound[k].need = true;
      if (r.healed) rendeRound[k].healed = true;
    }
    // 修25：只在“当时确实掉血、这轮又没回血”时才算白送；满血送 1 张是正常帮队友
    const rendeWaste = Object.keys(rendeRound).filter((k) => rendeRound[k].n === 1 && rendeRound[k].need && !rendeRound[k].healed);
    lines.push(`【仁德自检】仁德 ${rendeList.length} 次；局势多给 ${rendeWhy.length} 次（有理由，允许）、无理由超 2 张 ${rendePlain.length} 次（应当为 0）、只送 1 张没回血 ${rendeWaste.length} 次（白送，应为 0）`);
    for (const r of rendeList) lines.push(`  第${r.round}轮 ${r.who}→${r.to} 给 ${r.n} 张：${r.cards}${r.healed ? "（这轮回血）" : ""}${r.why ? "（局势：" + r.why + "）" : ""}`);
    lines.push("");
    const selfFlow = (dbg.flow || []).slice();
    const selfIdMap = {};
    const selfPublic = {};
    for (const p of ps) {
      selfIdMap[name(p)] = p.identity || "?";
      // 主公身份从开局起公开；其余身份默认隐藏，直到战报出现“XX的身份是…”
      if (p.identity === "zhu" || p.identity === "mingzhong") selfPublic[name(p)] = true;
    }
    const selfMain = (x) => x === "zhu" || x === "zhong" || x === "mingzhong";
    const selfSame = (a, b) => selfMain(a) && selfMain(b) || a === "fan" && b === "fan";
    // 修82-日志：原来同阵营审计要求"目标身份已公开"才算，可反贼/忠臣的身份直到死亡都不公开，
    // 于是反贼互拆、主公杀忠在自检里永远是 0 条——那两局【敌友自检】全绿、流水里全是互殴就是这么来的。
    // 现在照样计，但把"靠终局身份回推"的条目单独标出来，便于区分当场的和事后的。
    const selfHide = (n) => (selfPublic[n] ? "" : "　(身份隐蔽·终局判定)");
    const selfStrip = (str) => String(str == null ? "" : str).replace(/<[^>]*>/g, "");
    const selfCombat = ["杀", "火杀", "雷杀", "冰杀", "决斗", "火攻", "借刀", "南蛮入侵", "万箭齐发", "乱武", "奇袭", "水淹七军", "顺手牵羊", "过河拆桥", "乐不思蜀", "兵粮寸断"];
    // 修126：埋祸＝把你砍她的那张杀收进去，下回合逼你对她用出来。日志里紧挨着那张杀，
    // 靠下面回看 4 行就能认出来（rpc0225：吉本/PE钟会 被记成围杀自己人）。
    const selfForced = ["离间", "驱虎", "挑衅", "蛊惑", "借刀杀人", "流离", "乱武", "破怠", "焚城", "密诏", "危坠", "埋祸"];
    const selfHits = [];
    const selfHelp = [];
    const selfCombo = [];
    const selfNei = [];
    const selfAoe = [];
    const selfJudge = {};
    let lastAoe = null;
    for (let fi = 0; fi < selfFlow.length; fi++) {
      const t = selfStrip(selfFlow[fi].text);
      // 身份会随内奸继位等规则变化：优先采信战报中当时出现的“名字(身份)”标注，
      // 避免用终局身份回贴早期行为造成“同阵营敌意”误报。
      const idNow = t.match(/([^\s()]+?)\((zhu|zhong|mingzhong|fan|nei|commoner|unknown)\)/g) || [];
      for (const im of idNow) {
        const mm2 = im.match(/^([^\s()]+?)\(([a-z]+)\)$/);
        if (mm2 && selfIdMap[mm2[1]] !== void 0) selfIdMap[mm2[1]] = mm2[2];
      }
      const pub = t.match(/^([^\s]+?)的身份是#?g?(主公|忠臣|反贼|内奸|明忠|平民)/);
      if (pub) selfPublic[pub[1]] = true;
      let jm = t.match(/([^\s]+?)被贴上了(乐不思蜀|兵粮寸断|闪电)/);
      if (jm) (selfJudge[jm[1]] = selfJudge[jm[1]] || []).push(jm[2]);
      jm = t.match(/([^\s]+?)(?:进行|弃置了|获得了)(乐不思蜀|兵粮寸断|闪电)/);
      if (jm && selfJudge[jm[1]]) selfJudge[jm[1]] = selfJudge[jm[1]].filter((x) => x !== jm[2]);
      let mm = t.match(/^([^\s]+?)对([^\s]+?)使用了(.+?)【/);
      if (!mm) {
        const m2 = t.match(/^([^\s]+?) 使用【(.+?)】→ ([^\s]+)/);
        if (m2) mm = [null, m2[1], m2[3], m2[2]];
      }
      if (mm) {
        const fromN = mm[1];
        const toN = mm[2];
        const cardN = String(mm[3] || "").replace(/【.*$/, "");
        if (cardN === "南蛮入侵" || cardN === "万箭齐发" || cardN === "乱武") lastAoe = { from: fromN, card: cardN, i: fi };
        if (toN.indexOf("自己") >= 0 || toN.indexOf("#b") >= 0) continue;
        const aI = selfIdMap[fromN];
        const bI = selfIdMap[toN];
        const selfNeiCards = ["杀", "火杀", "雷杀", "冰杀", "决斗", "火攻", "借刀", "奇袭"];
        if (bI === "nei" && selfPublic[toN] && (aI === "zhu" || aI === "zhong" || aI === "mingzhong" || aI === "fan") && selfNeiCards.some((c) => cardN.indexOf(c) === 0)) {
          selfNei.push(`第${selfFlow[fi].round}轮 ${fromN}(${aI}) 打内奸 ${toN}(nei) ${cardN}`);
        }
        if (aI && bI && selfSame(aI, bI)) {
          if (selfCombat.some((c) => cardN.indexOf(c) === 0)) {
            let helped = false;
            if (cardN.indexOf("顺手牵羊") === 0 || cardN.indexOf("过河拆桥") === 0) {
              const jz = selfJudge[toN] || [];
              if (jz.length) helped = true;
            }
            let forced = "";
            if (!helped) {
              for (let k = Math.max(0, fi - 4); k < fi; k++) {
                const pt = selfStrip(selfFlow[k].text);
                for (const sk of selfForced) if (pt.indexOf("【" + sk + "】") >= 0) forced = sk;
              }
            }
            // 修36：目标闪了、并且紧接着发动了技能（雷击/刚烈/遗计这类“先挨一下才发动”的）
            // → 这是配合，不是敌意。
            let combo2 = "";
            if (!helped && !forced) {
              let sawShan = false;
              for (let k = fi + 1; k < Math.min(fi + 8, selfFlow.length); k++) {
                const pt = selfStrip(selfFlow[k].text);
                if (!sawShan && pt.indexOf(toN + "使用了闪") >= 0) sawShan = true;
                const skm = pt.match(/^(.+?)(?:对(.+?))?发动了【([^】]+)】/);
                if (sawShan && skm && skm[1].trim() === toN) { combo2 = skm[3]; break; }
                if (pt.indexOf(toN) >= 0 && pt.indexOf("伤害") >= 0) break;
              }
            }
            if (helped) selfHelp.push(`第${selfFlow[fi].round}轮 ${fromN}(${aI})→${toN}(${bI}) ${cardN}　[帮忙：拆判定区]`);
            else if (combo2) selfCombo.push(`第${selfFlow[fi].round}轮 ${fromN}(${aI})→${toN}(${bI}) ${cardN}　[配合：${toN}闪后发动${combo2}，不计敌意]`);
            else selfHits.push(`第${selfFlow[fi].round}轮 ${fromN}(${aI})→${toN}(${bI}) ${cardN}${forced ? "　[技能强制：" + forced + "]" : "　[AI 主动]"}${selfHide(toN)}`);
          }
        }
        continue;
      }
      const tm = t.match(/^([^\s]+?)对([^\s]+?)使用了桃【/);
      if (tm) {
        const tfrom = tm[1];
        const tto = tm[2];
        if (tto.indexOf("自己") < 0 && tto.indexOf("#b") < 0) {
          const aI2 = selfIdMap[tfrom];
          const bI2 = selfIdMap[tto];
          const aMain = aI2 === "zhu" || aI2 === "zhong" || aI2 === "mingzhong";
          const bMain = bI2 === "zhu" || bI2 === "zhong" || bI2 === "mingzhong";
          if (aMain && bI2 === "nei" || aI2 === "fan" && bMain) {
            selfHits.push(`第${selfFlow[fi].round}轮 ${tfrom}(${aI2}) 用桃救 ${tto}(${bI2})　[救敌人]`);
          }
        }
        continue;
      }
      const dm = t.match(/^([^\s]+?)受到了来自(.+?)的[^。]*?伤害/);
      if (dm) {
        const toN = dm[1];
        const fromN = dm[2].trim();
        const aI = selfIdMap[fromN];
        const bI = selfIdMap[toN];
        if (aI && bI && selfSame(aI, bI)) {
          const near = selfFlow.slice(fi, fi + 5).map((x) => selfStrip(x.text)).join("");
          const eleDmg = /[火雷]属性伤害/.test(t);
          const chain = eleDmg && near.indexOf("解除连环") >= 0;
          let multi = false;
          for (let k = Math.max(0, fi - 6); k < Math.min(selfFlow.length, fi + 6); k++) {
            if (k === fi) continue;
            const ot = selfStrip(selfFlow[k].text);
            if (ot.indexOf("受到了来自" + fromN) >= 0) { multi = true; break; }
          }
          if (lastAoe && lastAoe.from === fromN && fi - lastAoe.i <= 12) {
            selfAoe.push(`第${selfFlow[fi].round}轮 ${fromN}(${aI}) 的${lastAoe.card} 波及 ${toN}(${bI})`);
            continue;
          }
          if (chain) {
            selfAoe.push(`第${selfFlow[fi].round}轮 ${fromN}(${aI}) 火/雷伤害经铁索传导到 ${toN}(${bI})`);
            continue;
          }
          if (multi) {
            selfAoe.push(`第${selfFlow[fi].round}轮 ${fromN}(${aI}) 群体/技能伤害连带 ${toN}(${bI})`);
            continue;
          }
        }
        if (aI && bI && selfSame(aI, bI)) {
          let forcedD = "";
          for (let k = Math.max(0, fi - 14); k < fi; k++) {
            const pt = selfStrip(selfFlow[k].text);
            for (const sk of selfForced) if (pt.indexOf("【" + sk + "】") >= 0) forcedD = sk;
          }
          selfHits.push(`第${selfFlow[fi].round}轮 ${fromN}(${aI}) 伤害 ${toN}(${bI})　${forcedD ? "[技能强制：" + forcedD + "]" : "[AI 主动伤害]"}${selfHide(toN)}`);
        }
      }
    }
    const selfAct = selfHits.filter((h) => h.indexOf("[AI 主动") >= 0).length;
    const selfActPub = selfHits.filter((h) => h.indexOf("[AI 主动") >= 0 && h.indexOf("身份隐蔽") < 0).length;
    lines.push(`【敌友自检】同阵营敌意 ${selfHits.length} 条，其中 AI 主动 ${selfAct} 条（当场公开身份 ${selfActPub} 条 / 靠终局身份回推 ${selfAct - selfActPub} 条；技能强制、帮忙拆判定区、AOE 波及不算）`);
    for (const h of selfHits.slice(0, 15)) lines.push("  !" + h);
    if (selfHits.length > 15) lines.push(`  ...另有 ${selfHits.length - 15} 条`);
    if (selfAoe.length) {
      lines.push(`【群体波及】${selfAoe.length} 条（AOE/铁索传导/群体技能溅到同阵营，不计入主动敌意）`);
      for (const h of selfAoe.slice(0, 8)) lines.push("  ~" + h);
    }
    const thefts = game && game._smartTheft || [];
    if (thefts.length) {
      lines.push(`【偷牌自检】技能/无牌转移拿走主忠的牌 ${thefts.length} 条（已计入该角色嫌疑）`);
      for (const x of thefts.slice(0, 10)) lines.push(`  第${x.round}轮 ${x.who} 从 ${x.to} 拿走 ${x.card}`);
    }
    if (selfNei.length) {
      lines.push(`【打内奸自检】主忠/反贼 对内奸出手 ${selfNei.length} 条（反贼满编时属于帮对面）`);
      for (const h of selfNei.slice(0, 10)) lines.push("  ~" + h);
      if (selfNei.length > 10) lines.push(`  ...另有 ${selfNei.length - 10} 条`);
    }
    if (selfHelp.length) {
      lines.push(`【敌友自检·帮忙】同阵营拆判定区 ${selfHelp.length} 条（拆乐/兵/闪电属于帮忙，不计入敌意）`);
      for (const h of selfHelp.slice(0, 10)) lines.push("  +" + h);
      if (selfHelp.length > 10) lines.push(`  ...另有 ${selfHelp.length - 10} 条`);
    }
    try {
      const zs = [];
      for (const q of (game.players || []).concat(game.dead || [])) {
        if (!q) continue;
        const n = get.smartZhuSkillHelpOf(q) || 0;
        if (n > 0) zs.push(`${q.name}(${q.identity})配合主公技 ${n} 次`);
        else if (n < 0) zs.push(`${q.name}(${q.identity})拒绝发动主公技 ${Math.abs(n)} 次（表反）`);
      }
      if (zs.length) lines.push(`【敌友自检·主公技】${zs.join("；")}`);
    } catch (e) { }
    if (selfCombo.length) {
      lines.push(`【敌友自检·配合】同阵营"砍一下换技能" ${selfCombo.length} 条（闪后发动技能，属于配合，不计入敌意）`);
      for (const h of selfCombo.slice(0, 10)) lines.push("  =" + h);
      if (selfCombo.length > 10) lines.push(`  ...另有 ${selfCombo.length - 10} 条`);
    }
    const groupHits = [];
    for (let gi = 0; gi < selfFlow.length; gi++) {
      const gt = selfStrip(selfFlow[gi].text);
      const um = gt.match(/^(.+?)对(.+?)使用了(五谷丰登|桃园结义)【/);
      if (!um) continue;
      const fromN = um[1].trim();
      const cardK = um[3];
      const owner = selfIdMap[fromN];
      if (!owner) continue;
      let allyB = 0, foeB = 0;
      for (let k = gi + 1; k < Math.min(gi + 14, selfFlow.length); k++) {
        const pt = selfStrip(selfFlow[k].text);
        if (/的回合开始/.test(pt) || /^.+对.+使用了/.test(pt)) break;
        let ben = "";
        if (cardK === "五谷丰登") {
          const bm = pt.match(/^(.+?)选择了/);
          if (bm) ben = bm[1].trim();
        } else {
          const bm = pt.match(/^(.+?)回复了一点体力/);
          if (bm) ben = bm[1].trim();
        }
        if (!ben) continue;
        const bi = selfIdMap[ben];
        if (!bi) continue;
        if (bi === owner || selfSame(owner, bi)) allyB++;
        else foeB++;
      }
      if (allyB < foeB) groupHits.push(`第${selfFlow[gi].round}轮 ${fromN}(${owner}) 放【${cardK}】：己方受益 ${allyB} 人、敌方受益 ${foeB} 人`);
    }
    const gstats = typeof game !== "undefined" && game && game._smartGuardCount || {};
    // 修80：把修55 收集的"这张牌当时给每个候选算的分"写进导出日志。
    // 目的：以后问「为什么打他」，日志里直接能看到当时每个候选的 态度 / 最终估值，
    // 不用再从结果倒推（r1 大乔对郭嘉火攻这种"态度 +4 却打出去"的怪账，就是靠这张表定性的）。
    try {
      const trAll = typeof _status !== "undefined" && _status._smartTrAll || [];
      if (trAll.length) {
        lines.push(`【出牌候选估值】最近 ${trAll.length} 组定向牌（att=当时态度，v=最终估值，v>0 才会打）`);
        for (const tr of trAll) {
          let who = "?";
          try {
            who = (tr.who && (get.translation(tr.who) || tr.who.name)) || "?";
          } catch (e) {
            who = tr.who && tr.who.name || "?";
          }
          const rows = (tr.rows || []).map((r) => {
            let nm = "?";
            try {
              nm = (r.t && (get.translation(r.t) || r.t.name)) || "?";
            } catch (e) {
              nm = r.t && r.t.name || "?";
            }
            const id = r.t && r.t.identity || "-";
            const attV = typeof r.att === "number" ? r.att.toFixed(2) : r.att;
            const valV = typeof r.v === "number" ? r.v.toFixed(2) : r.v;
            return `${nm}(${id}) att=${attV} v=${valV}`;
          });
          lines.push(`  第${tr.round}轮 ${who}「${tr.card}」→ ${rows.join("　")}`);
        }
      }
    } catch (e) {
    }
    lines.push(`【规则触发】主公守卫 ${gstats.zhu || 0} 次、AOE 判负 ${gstats.zhuAoe || 0} 次、AOE 主公让行 ${gstats.zhuAoeFree || 0} 次、救人守卫 ${gstats.tao || 0} 次、打内奸守卫 ${gstats.nei || 0} 次、打内奸拦截 ${gstats.neiUse || 0} 次、内奸已咬我方放行 ${gstats.neiPass || 0} 次、内奸残血收人放行 ${gstats.neiOpen || 0} 次、团体牌拦截 ${gstats.group || 0} 次、集智锦囊加成 ${gstats.trickDraw || 0} 次、仁德桃自食压制 ${gstats.rendeTao || 0} 次、酒前置压制 ${gstats.jiuHold || 0} 次、火攻让位无中 ${gstats.huogongWuzhong || 0} 次、反悔 ${gstats.undo || 0} 次、延时锦囊放行 ${gstats.delayFree || 0} 次、延时锦囊出手 ${gstats.delayUse || 0} 次、延时锦囊让位 ${gstats.delayHold || 0} 次、团体牌让位 ${gstats.groupHold || 0} 次、AOE 净收益放行 ${gstats.aoeNet || 0} 次、AOE 净收益拦下 ${gstats.aoeNetNo || 0} 次、仁德溢出送牌 ${gstats.rendeOverflow || 0} 次、狂斧自伤拦截 ${gstats.kuangGuard || 0} 次、防具免疫让位 ${gstats.armor || 0} 次、团体无懈判定 ${gstats.wuxieGroup || 0} 次、残血吃桃 ${gstats.taoEat || 0} 次、身份未明缓手 ${gstats.unknownHold || 0} 次、内奸证据放行 ${gstats.neiEvidence || 0} 次、排除法收内 ${gstats.clearNeiBlow || 0} 次、内奸收益压 ${gstats.neiProfitPush || 0} 次、内奸收益护 ${gstats.neiProfitHold || 0} 次、内奸打主放开 ${gstats.neiZhu || 0} 次、内奸护盾 ${gstats.neiShield || 0} 次、内奸不拆盾 ${gstats.neiLoyalSave || 0} 次、内奸放弃打主 ${gstats.neiZhuHold || 0} 次、内奸装忠收残 ${gstats.neiEndLoyal || 0} 次、内奸压忠 ${gstats.neiPressureLoyal || 0} 次、内奸清忠 ${gstats.neiClearLoyal || 0} 次、内奸收尾护主 ${gstats.neiClearZhuHold || 0} 次、内奸锁定集火 ${gstats.neiLockHit || 0} 次、内奸锁定护忠 ${gstats.neiLockHold || 0} 次、友伤闸门拦下 ${gstats.friendFire || 0} 次、反贼认队友 ${gstats.fanMate || 0} 次、反贼无据不谈同伙 ${gstats.fanNoEviMate || 0} 次、内奸火攻点主忠 ${gstats.neiPoke || 0} 次、内奸兜底被真打否决 ${gstats.neiHoldHit || 0} 次、拆顺记敌 ${gstats.fanCtrl || 0} 次、技能夺牌记敌 ${gstats.theftDir || 0} 次、技能夺牌越主表忠 ${gstats.theftZhuSkip212 || 0} 次、转移伤害忽略 ${gstats.transIgnore || 0} 次、友方延时控制降级 ${gstats.allyDelay || 0} 次、表忠减罚 ${gstats.loyalDef || 0} 次、技能伤害入账 ${gstats.skillHit || 0} 次、打主明证 ${gstats.eviAntiMain || 0} 次、打反明证 ${gstats.eviLoyalFight || 0} 次、帮主明证（送牌给主忠）${gstats.eviHelpMain || 0} 次、打我方还手 ${gstats.hitOurSide97 || 0} 次、摩擦弱证 ${gstats.mateHurt93 || 0} 次、反贼排除法 ${gstats.fanSweep93 || 0} 次、反贼无明证弃手 ${gstats.fanNoTarget || 0} 次、反贼摩擦熔断 ${gstats.fanFrictionCap || 0} 次、送技能豁免 ${gstats.giftStrike || 0} 次、无据不兜底 ${gstats.foeFloor || 0} 次、反见帮主 ${gstats.fanSeesLoyal || 0} 次、反贼清空收内 ${gstats.neiLockHit || 0} 次（按候选目标计数，不是出牌次数）、反清前不压内 ${gstats.preClearHold || 0} 次、友军摩擦豁免 ${gstats.allyScuffle || 0} 次、内奸不缓手 ${gstats.neiFree || 0} 次、忠不救主公打的人 ${gstats.taoMainFoe || 0} 次、拆敌判定区拦下 ${gstats.delayUnhelp || 0} 次、火攻放行 ${gstats.huogongFree || 0} 次、帮反送牌降为敌档 ${gstats.helpFan || 0} 次、资敌者放行 ${gstats.gateGiftF || 0} 次、无懈阵营拦下 ${gstats.wuxieVeto || 0} 次、顺盾回血 ${gstats.lionGift || 0} 次、内奸护住残反 ${gstats.neiShieldFan || 0} 次、火攻解禁 ${gstats.huogongUnlock || 0} 次、主忠不给内送牌 ${gstats.rendeNeiHold || 0} 次、只无懈弱敌 ${gstats.wuxieWeakFoe || 0} 次、有敌人不打路人 ${gstats.noFoeHold || 0} 次、反配额满转敌 ${gstats.fanQuotaFull || 0} 次、反贼还手 ${gstats.fanRetaliate || 0} 次、身份引擎生效 ${gstats.idEngine || 0} 次、身份溢出改判 ${gstats.idOverflow || 0} 次、反清点完 ${gstats.idFanFull || 0} 次、反内点齐 ${gstats.idFanNeiFull || 0} 次、帮拆判定区 ${gstats.judgeHelp19 || 0} 次、配合主公技 ${gstats.zhuSkillHelp || 0} 次、技能强制跳过 ${gstats.forcedUse || 0} 次、试探半权 ${gstats.halfEvi || 0} 次、内奸平衡 ${gstats.neiBalance || 0} 次、内奸还手 ${gstats.neiHitBack || 0} 次、强制牌豁免 ${gstats.forced136 || 0} 次、提前点名内 ${gstats.neiEarly138 || 0} 次、嫌疑点名内 ${gstats.neiLean130 || 0} 次、内奸挤忠位 ${gstats.mateLean140 || 0} 次、排除法点名内 ${gstats.neiElim141 || 0} 次、排除法按敌意点名 ${gstats.neiElim142 || 0} 次、借刀跳过敌意 ${gstats.jdSkip142 || 0} 次、借刀入行为序列 ${gstats.jdUse214 || 0} 次、借刀被迫出牌 ${gstats.jdForced142 || 0} 次、借刀归因还权 ${gstats.jdCredit142 || 0} 次、借刀伤害见到 ${gstats.jdDmgSeen142 || 0} 次、内奸定性对齐 ${gstats.neiAnchor143 || 0} 次、嫌疑口径统一 ${gstats.neiSuspectSync143 || 0} 次、内亡不点名 ${gstats.neiDeadNoName144 || 0} 次、借刀配对遗留 ${gstats.jdPairUnused144 || 0} 次、借刀配对空集 ${gstats.jdPairEmpty144 || 0} 次、借刀配对错人 ${gstats.jdPairMiss144 || 0} 次、借刀配对命中 ${gstats.jdPairHit144 || 0} 次、伤害事件源 ${gstats.dmgShadow145 || 0} 次、伤害源可用 ${gstats.dmgUsable145 || 0} 次、扣血事件 ${gstats.dmgHpDown145 || 0} 次、配合取数轮 ${gstats.dmgSrc133 || 0} 次、送闪不锚反 ${gstats.giftAnchor147 || 0} 次、AOE不入证据 ${gstats.aoeNoEvi148 || 0} 次、硬拦截已关 ${gstats.gateOff148 || 0} 次、铁索连锁记证 ${gstats.tieLock154 || 0} 次、铁索解锁反向记证 ${gstats.tieUnlock154 || 0} 次、防具弃杀豁免 ${gstats.discDefSkip158 || 0} 次、打未定记忠 ${gstats.hitUnknownPro158 || 0} 次、打未定中性 ${gstats.hitUnknownNeutral207 || 0} 次、无懈保主记忠 ${gstats.wuxieHelp209 || 0} 次、已打主弃牌豁免 ${gstats.discHitMainSkip159 || 0} 次、出牌阶段被跳过弃牌豁免 ${gstats.discSkipUse173 || 0} 次、友军伤害压负 ${gstats.allyDmgClamp152 || 0} 次、友军顺拆压负 ${gstats.allyCtrlClamp152 || 0} 次、弃牌方向取证 ${gstats.discDir152 || 0} 次、借刀弃牌取证 ${gstats.discJiedao212 || 0} 次、弃牌方向-单侧 ${gstats.discDirOneSide153 || 0} 次、弃牌方向-双面 ${gstats.discDirMixed153 || 0} 次、弃牌方向-未定半分 ${gstats.discDirHalf153 || 0} 次、有杀不出明牌 ${gstats.idleHalf171 || 0} 次、青囊护栏拦资敌 ${gstats.healGuard152 || 0} 次、反配额满不再转敌 ${gstats.fanQuotaFullSkip || 0} 次、smartIsFoe ${gstats.smartIsFoe || 0} 次、smartRank96 ${gstats.smartRank96 || 0} 次、期望态度 ${gstats.expAtt163 || 0} 次、驱虎无正收益目标不出 ${gstats.quhuNoPos211 || 0} 次`);
      // 修59：把"排除法当场定死了谁"写进报告，方便对照日志核账
      try {
        const label59 = { zhu: "主", zhong: "忠", fan: "反", nei: "内" };
        const views59 = [];
        if (game && game.zhu) views59.push(game.zhu);
        let neiP59 = null;
        try {
          neiP59 = (game.players || []).find((p) => p && p.identity === "nei" && (typeof p.isAlive !== "function" || p.isAlive()));
        } catch (e) {
          neiP59 = null;
        }
        if (neiP59 && neiP59 !== game.zhu) views59.push(neiP59);
        for (const vp of views59) {
          const forced59 = get.smartCensusForce(vp) || {};
          const keys59 = Object.keys(forced59);
          const dbg59 = get._smartCensusLast;
          if (keys59.length) {
            lines.push(`【身份推断】${name(vp)} 视角排除法定死 ${keys59.length} 人（人数配额 + 公开行为）`);
            for (const k of keys59.slice(0, 10)) {
              let p59 = null;
              try {
                p59 = (game.players || []).concat(game.dead || []).find((q) => q && String(q.playerid || q.name) === String(k));
              } catch (e) {
                p59 = null;
              }
              lines.push(`  ${p59 ? name(p59) : k} = ${label59[forced59[k]] || forced59[k]}`);
            }
          } else if (dbg59 && dbg59.left) {
            // 修61：未知 0 人时不再打"暂未定死 0 人（0/0/0）"
            if (!dbg59.unknown) lines.push(`【身份推断】${name(vp)} 视角：全场身份已明（配额 忠${dbg59.left.zhong || 0}/反${dbg59.left.fan || 0}/内${dbg59.left.nei || 0} 余 0）`);
            else lines.push(`【身份推断】${name(vp)} 视角暂未定死：未知 ${dbg59.unknown} 人（忠位余 ${dbg59.left.zhong || 0} / 反位余 ${dbg59.left.fan || 0} / 内位余 ${dbg59.left.nei || 0}，已定死 ${dbg59.forced || 0} 人）`);
          }
        }
      } catch (e) {
      }
    const heals = (typeof _status !== "undefined" && _status.smartDebug && _status.smartDebug.healSmall || []).slice();
    if (heals.length) {
      const badHeal = heals.filter((h) => h.att < 0 || h.who.indexOf("(nei)") >= 0 && h.to.indexOf("(zhu)") >= 0);
      lines.push(`【结姻/青囊自检】回血 ${heals.length} 次，给敌人/内奸给主公回血 ${badHeal.length} 次（应为 0）`);
      for (const h of heals.slice(0, 10)) lines.push(`  ${badHeal.indexOf(h) >= 0 ? "!" : " "}第${h.round}轮 ${h.who} → ${h.to}　态度${h.att}　自己${h.selfHp}　弃${h.cards}`);
      if (heals.length > 10) lines.push(`  ...另有 ${heals.length - 10} 次`);
    }
    const aoeDbg = (dbg.aoe || []).slice(-6);
    if (aoeDbg.length) {
      try {
        const trAll = (typeof _status !== "undefined" && _status._smartTrAll) || [];
        lines.push(`【选目标评估】最近 ${trAll.length} 次出牌候选（按估值降序；att 为当时的敌友态度）`);
        for (const tr of trAll) {
          const rows = (tr.rows || []).slice().sort((a, b) => b.v - a.v);
          const txt = rows.map((r) => `${name(r.t)} att${r.att} → ${r.v}`).join("　|　");
          lines.push(`  第${tr.round}轮 ${name(tr.who)} 用【${get.translation(tr.card)}】：${txt || "-"}`);
        }
      } catch (e) {
      }
      lines.push(`【AOE 判定明细】（候选级记录：被 AOE 净收益闸门拦下的候选也列在这里，净<0 基本都是拦下的那一下，不代表已经打出去）`);
      for (const a of aoeDbg) lines.push(`  第${a.round}轮 ${a.who} 的${get.translation(a.card)}：敌命中${a.eHits}${a.eHitsRaw != null ? `（原始${a.eHitsRaw}，敌目标${a.eTargets}）` : ""} 己命中${a.aHits} 敌方收益${Math.round(a.enemy * 10) / 10} 己方损失${Math.round(a.ally * 10) / 10} 净${Math.round(a.net * 10) / 10}`);
    }
    lines.push(`【团体牌自检】五谷丰登/桃园结义 净亏 ${groupHits.length} 条（己方受益人数少于敌方即为亏）`);
    for (const h of groupHits.slice(0, 10)) lines.push("  !" + h);
    if (groupHits.length > 10) lines.push(`  ...另有 ${groupHits.length - 10} 条`);
    lines.push("");
    const history = typeof _status !== "undefined" && _status.globalHistory || [];
    const startRound = Math.max(0, history.length - 12);
    const flow = selfFlow;
    lines.push(`【出牌流水（原版记录，全量 ${flow.length} 条，按时间正序）】`);
    for (const it of flow) {
      lines.push(`  [第${it.round}轮] ${it.text}`);
    }
    lines.push("");
    lines.push(`【出牌与体力变化（最近 ${Math.min(12, history.length)} 个行动回合；编号是历史记录序号，不等于游戏轮次）】`);
    for (let r = startRound; r < history.length; r++) {
      const round = history[r] || {};
      lines.push(`—— 回合 #${r + 1} ——`);
      for (const evt of round.useCard || []) {
        if (!evt) continue;
        lines.push(`  ${name(evt.player)} 使用【${cardName(evt.card)}】→ ${(evt.targets || []).map(name).join("、") || "无目标"}`);
      }
      for (const evt of round.changeHp || []) {
        if (!evt || !evt.num) continue;
        let src = null;
        try {
          const pv = evt.parent;
          if (pv && pv.name === "damage" && pv.player) src = pv.player;
        } catch (e) {
        }
        lines.push(`  ${src ? name(src) + " → " : ""}${name(evt.player)} 体力${evt.num > 0 ? "+" : ""}${evt.num}`);
      }
    }
    lines.push("");
    lines.push("（把整份文件或上面任意一行发给我，就能定位到具体判定。）");
    return { text: lines.join("\r\n"), filename };
  }
  /**
   * 保存文本：桌面版写到桌面，否则走浏览器下载。
   */
  smartSaveText(text, filename) {
    try {
      if (lib.node && lib.node.fs && lib.node.path) {
        const fs = lib.node.fs;
        const path = lib.node.path;
        let dir = null;
        try {
          const root = process.cwd();
          const logDir = path.join(root, "log");
          if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
          if (fs.existsSync(logDir)) dir = logDir;
        } catch (e) {
        }
        if (!dir) {
          try {
            const env = process["env"] || {};
            const home = env.USERPROFILE || env.HOME || "";
            const desk = home ? path.join(home, "Desktop") : "";
            if (desk && fs.existsSync(desk)) dir = desk;
          } catch (e) {
          }
        }
        if (!dir) dir = process.cwd();
        const full = path.join(dir, filename);
        fs.writeFileSync(full, text, "utf-8");
        return full;
      }
    } catch (e) {
    }
    try {
      const cap = typeof window !== "undefined" ? window.Capacitor : null;
      const isNative = cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform();
      if (isNative && typeof game !== "undefined" && game && typeof game.writeFile === "function") {
        return new Promise((resolve) => {
          let settled = false;
          const finish = (err) => {
            if (settled) return;
            settled = true;
            if (err) {
              const msg = err && err.message ? err.message : String(err);
              resolve("导出失败：" + msg + "\n把这句话截图发我。");
            } else {
              resolve("log/" + filename);
            }
          };
          try {
            game.writeFile(text, "log", filename, finish);
          } catch (e) {
            finish(e);
          }
          setTimeout(() => finish(null), 8e3);
        });
      }
    } catch (e) {
    }
    try {
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(a.href), 3e3);
    } catch (e) {
    }
    return filename;
  }
  smartConfig() {
    if (get._smartConfig) return get._smartConfig;
    const external = typeof window !== "undefined" && window.__SMART_CONFIG || lib && lib.smartConfig;
    const mode = lib && lib.smartAIMode || external && external.defaultMode || "fair";
    const weights = {
      alive: 0.24,
      hp: 0.24,
      hand: 0.18,
      equip: 0.16,
      delay: 0.10,
      zhuRisk: 0.18,
      tempo: 0.08,
      evidence: 0.75
    };
    const profiles = {
      fair: { searchBudget: 24, posteriorTemp: 1.15, oracle: false, weights },
      strong: { searchBudget: 64, posteriorTemp: 0.95, oracle: false, weights: { ...weights, evidence: 0.9, tempo: 0.12 } },
      oracle: { searchBudget: 80, posteriorTemp: 0.65, oracle: true, weights: { ...weights, evidence: 1.2 } }
    };
    if (external && external.modes) Object.assign(profiles, external.modes);
    get._smartConfig = { mode, ...profiles[mode] || profiles.fair, profiles };
    return get._smartConfig;
  }
  smartW(name, fallback) {
    const cfg = get.smartConfig();
    return cfg.weights && name in cfg.weights ? cfg.weights[name] : fallback;
  }
  smartSoftmax(scores, temp) {
    const entries = Object.entries(scores || {});
    if (!entries.length) return {};
    temp = temp || 1;
    const max = Math.max(...entries.map(([, v]) => v));
    let sum = 0;
    const out = {};
    for (const [k, v] of entries) {
      const z = Math.exp((v - max) / temp);
      out[k] = z;
      sum += z;
    }
    for (const k in out) out[k] /= sum;
    return out;
  }
  smartRoleTemplate(total) {
    const fan = Math.max(1, Math.ceil(total / 2));
    const nei = 1;
    const zhong = Math.max(0, total - fan - nei - 1);
    return { zhu: 1, zhong, fan, nei };
  }
  /**
   * 修59：身份排除法（人数配额 + 公开行为），给每个视角算出"整批能定死的人"。
   * 身份局的坑位是固定的：主 1、内 1、反 ceil(n/2)、忠 n-2-反。先把自己、主公、已亮明、已阵亡的人填进配额，
   * 再看剩下的坑和剩下的人：
   *   1) 坑位用完的角色直接划掉（反贼确认齐了，剩下的人就不可能是反）；
   *   2) 某角色剩下的坑位正好等于"还能当这个角色"的人数时，这批人整批定死；
   *   3) 真打过主公/明忠的人不可能是忠臣；真打过已确认反贼的人不像反贼（门槛 2，反贼内讧也会发生）；
   *   4) 只有一种可能的人收尾定死；定之前做一次"剩余人能不能填满剩余坑"的匹配校验，填不满就不定。
   * 内奸视角因此能一次定死"打主忠的 4 个是反、剩下 2 个是忠"，不用等谁亮身份。
   */
  smartCensusForce(viewer) {
    if (!viewer || !game || !game.players || lib.smartAI === false) return {};
    let key = "";
    try {
      const eng195c = get.smartIdEngine();
      key = ((eng195c && eng195c.ver) || "") + "|" + ((game && game._smartZhuHelpRev) || 0) + "|" + (viewer.playerid || viewer.name || "?");
    } catch (e195c) {
      key = "";
    }
    const store = get._smartCensusStore || (get._smartCensusStore = {});
    if (key && store[key]) {
      get._smartCensusLast = store[key].info || null;
      return store[key].f || {};
    }
    if (_status._smartCensusCalc) return {};
    _status._smartCensusCalc = true;
    try {
      // 座位要连阵亡的一起算：死了的人身份全场公开，正好用来填配额
      const all = [];
      for (const p of (game.players || []).concat(game.dead || [])) {
        if (!p || all.indexOf(p) >= 0) continue;
        all.push(p);
      }
      const tpl = get.smartRoleTemplate(all.length);
      const left = { zhu: tpl.zhu || 0, zhong: tpl.zhong || 0, fan: tpl.fan || 0, nei: tpl.nei || 0 };
      const unknown = [];
      for (const p of all) {
        const id = get.smartKnowId(viewer, p);
        if (id) left[id] = (left[id] || 0) - 1;
        else unknown.push(p);
      }
      let out = {};
      if (!unknown.length) {
        if (key) store[key] = out;
        return out;
      }
      // 公开行为：对主忠侧 / 对已确认反贼 的真伤害（smartTraitorParts 的账本，只含打出来的牌）
      const dmgVs = (p, side) => {
        let d = 0;
        try {
          const parts = get.smartTraitorParts(p);
          const v = (parts && parts.v) || {};
          for (const k in v) {
            const e = v[k];
            if (e && e.side === side) d += e.dmg || 0;
          }
        } catch (e) {
          d = 0;
        }
        return d;
      };
      const cand = {};
      for (const p of unknown) {
        const c = { zhong: 1, fan: 1, nei: 1 };
        if (left.zhong <= 0) c.zhong = 0;
        if (left.fan <= 0) c.fan = 0;
        if (left.nei <= 0) c.nei = 0;
        // 打主忠的伤害要排掉"为触发雷击/刚烈砍主公"和"卖血配合"——那两种忠臣也干
        let combo = false, sell = false;
        try {
          combo = !!get.smartComboHit(p, game.zhu);
          sell = !!get.smartSellHit(p, game.zhu);
        } catch (e) {
          combo = false;
          sell = false;
        }
        // 修60：控制牌（拆主/顺主/贴乐贴兵）也算明跳反，两次以上才按反贼算
        let hurt60c = { dmg: 0, ctrl: 0 };
        try {
          hurt60c = get.smartHurtMain(p) || { dmg: 0, ctrl: 0 };
        } catch (e) {
          hurt60c = { dmg: 0, ctrl: 0 };
        }
        if ((dmgVs(p, "M") >= 1 || hurt60c.ctrl >= 2) && !combo && !sell) c.zhong = 0;
        if (dmgVs(p, "F") >= 2) c.fan = 0;
        if (!c.zhong && !c.fan && !c.nei) {
          // 证据打架（比如刚被反贼打、又去打了主公）：至少"不是忠臣"这条保留，其余放宽
          c.fan = 1;
          c.nei = 1;
        }
        cand[p.playerid] = c;
      }
      // 剩余的人能不能把剩余的坑填满（匈牙利匹配，规模很小）
      const feasible = () => {
        const slots = [];
        for (const r of ["zhong", "fan", "nei"]) for (let i = 0; i < left[r]; i++) slots.push(r);
        const free = unknown.filter((p) => !out[p.playerid]);
        if (slots.length !== free.length) return false;
        const match = new Array(slots.length).fill(-1);
        const tryK = (pi, seen) => {
          for (let si = 0; si < slots.length; si++) {
            if (seen[si]) continue;
            if (!cand[free[pi].playerid][slots[si]]) continue;
            seen[si] = 1;
            if (match[si] === -1 || tryK(match[si], seen)) {
              match[si] = pi;
              return true;
            }
          }
          return false;
        };
        for (let pi = 0; pi < free.length; pi++) if (!tryK(pi, [])) return false;
        return true;
      };
      for (let pass = 0; pass < 4; pass++) {
        let changed = false;
        for (const r of ["nei", "zhong", "fan"]) {
          if (left[r] <= 0) continue;
          const ps = unknown.filter((p) => !out[p.playerid] && cand[p.playerid][r]);
          if (ps.length !== left[r] || !ps.length) continue;
          const snapOut = { ...out };
          const snapLeft = { ...left };
          const snapCand = {};
          for (const p of unknown) snapCand[p.playerid] = { ...cand[p.playerid] };
          for (const p of ps) {
            out[p.playerid] = r;
            cand[p.playerid] = { zhong: r === "zhong" ? 1 : 0, fan: r === "fan" ? 1 : 0, nei: r === "nei" ? 1 : 0 };
          }
          left[r] = 0;
          for (const p of unknown) if (!out[p.playerid]) cand[p.playerid][r] = 0;
          if (!feasible()) {
            // 这一批定死之后，剩下的人填不满剩下的坑——说明还有别的可能，撤回
            out = snapOut;
            for (const k of Object.keys(left)) left[k] = snapLeft[k];
            for (const k in snapCand) cand[k] = snapCand[k];
            continue;
          }
          changed = true;
        }
        if (!changed) break;
      }
      for (const p of unknown) {
        if (out[p.playerid]) continue;
        const c = cand[p.playerid];
        const opts = ["zhong", "fan", "nei"].filter((r) => c[r]);
        if (opts.length === 1) out[p.playerid] = opts[0];
      }
      const info = { viewer: viewer.playerid || viewer.name, total: all.length, left: { ...left }, unknown: unknown.length, forced: Object.keys(out).length };
      get._smartCensusLast = info;
      if (key) {
        store[key] = { f: out, info };
        if (Object.keys(store).length > 60) for (const k in store) delete store[k];
      }
      return out;
    } catch (e) {
      return {};
    } finally {
      _status._smartCensusCalc = false;
    }
  }
  smartRoleProbs(viewer, target) {
    const roles = ["zhu", "zhong", "fan", "nei"];
    if (_status._smartRoleProbsCalc) return { zhu: 0.25, zhong: 0.25, fan: 0.25, nei: 0.25 };
    _status._smartRoleProbsCalc = true;
    try {
    const known = get.smartKnowId(viewer, target);
    if (known) return Object.fromEntries(roles.map((r) => [r, r === known ? 1 : 0]));
    // 修59：排除法定死的人，直接按定死的身份算，不再走软证据
    try {
      const forcedAll = get.smartCensusForce(viewer) || {};
      const forcedRole = forcedAll[target.playerid];
      if (forcedRole) return Object.fromEntries(roles.map((r) => [r, r === forcedRole ? 1 : 0]));
    } catch (e) {
    }
    const total = game.players.length;
    const template = get.smartRoleTemplate(total);
    const remaining = { ...template };
    let unknownNum = 0;
    for (const p of game.players) {
      const id = get.smartKnowId(viewer, p);
      if (!id) {
        unknownNum++;
        continue;
      }
      remaining[id]--;
    }
    const priors = {};
    // 修59：坑位用完的角色先验直接给 0（原来压到 0.02，等于"反贼满了还留着 2% 的可能当反"）
    let anyLeft = 0;
    for (const r of roles) {
      const q = remaining[r] || 0;
      priors[r] = q > 0 ? q / Math.max(1, unknownNum) : 0;
      if (q > 0) anyLeft = 1;
    }
    if (!anyLeft) for (const r of roles) priors[r] = 0.25;
    const zhu = game.zhu;
    const scores = {};
    for (const r of roles) scores[r] = priors[r] > 0 ? Math.log(priors[r]) : -50;
    // 修168：禁止用 get.attitude(target, zhu)——那是目标自己按真实底牌对主公的态度，
    // 会把未公开身份直接喂给角色概率。这里只读公开行为：打过主公→偏反，帮过主公→偏忠。
    try {
      let hurtZ = 0, atkZ = 0, helpZ = 0;
      try { const hz = get.smartHurtMain(target) || {}; hurtZ = (hz.dmg || 0) + (hz.ctrl || 0); } catch (e1) { }
      try { if (typeof get.smartAtkMain === "function") atkZ = get.smartAtkMain(target) || 0; } catch (e2) { }
      try { if (typeof get.smartHelpMain === "function") helpZ = get.smartHelpMain(target) || 0; } catch (e3) { }
      try { if (typeof get.smartLoyalFight === "function") helpZ += get.smartLoyalFight(target) || 0; } catch (e4) { }
      if (hurtZ > 0 || atkZ > 0) {
        scores.fan += 1.25;
        scores.nei += 0.85;
      } else if (helpZ > 0) {
        scores.zhong += 1.05;
      }
    } catch (e) {
    }
    // 修134（用户口径）：内奸立场下"打我"＝"打主忠"。内奸不杀主公，本身就在对内表忠；
    // 反贼痛打内奸，等于在砍主忠的帮手，所以打我的人就是反。亮明身份的照旧由 smartKnowId 直接定，
    // 这里补的是"身份还没摊开时"的信念证据，让内奸至少能认出正在砍自己的那几个人。
    try {
      if (viewer !== target && get.smartKnowId(viewer, viewer) === "nei") {
        const hitNei134 = get.smartHitMe(viewer, target) ? 1 : 0;
        const dirNei134 = get.smartDirHit(viewer, target) ? 1 : 0;
        if (hitNei134) {
          scores.fan += 1.15;
          scores.nei -= 0.35;
        } else if (dirNei134) {
          scores.fan += 0.7;
          scores.nei -= 0.2;
        }
      }
    } catch (e) {
    }
    for (const p of game.players) {
      if (p === target) continue;
      const id = get.smartKnowId(viewer, p);
      if (!id) continue;
      // 修168：这里也不能问“target 自己怎么看待 p”（会按 target 真实身份算 rawAttitude）。
      // 只看 target 对公开已知身份的人有没有出过攻击/控制牌。
      let hitP = false;
      try {
        hitP = !!(get.smartHitMe(p, target) || (typeof get.smartDirHit === "function" && get.smartDirHit(p, target)));
      } catch (e) {
        hitP = false;
      }
      if (!hitP) continue;
      if (id === "fan") {
        scores.zhong += 1.0;
      } else if (id === "zhu" || id === "zhong") {
        scores.fan += 1.0;
        scores.nei += 0.7;
      }
    }
    let neiEvidence = 0;
    try {
      // smartNeiEvidence 返回的是证据对象 {score,helpF,idle,reasons}；
      // 直接当数字做乘法会得到 NaN，把整套角色后验概率毒成 NaN（局势值随之失真）。
      const evdObj = get.smartNeiEvidence(viewer, target);
      neiEvidence = evdObj && typeof evdObj === "object" ? evdObj.score || 0 : evdObj || 0;
    } catch (e) {
    }
    scores.nei += Math.max(-1.5, Math.min(2.5, neiEvidence * 0.45));
    const cfg = get.smartConfig();
    const probs = get.smartSoftmax(scores, cfg.posteriorTemp);
    let sum = 0;
    for (const r of roles) {
      probs[r] = (probs[r] || 0) * priors[r];
      sum += probs[r];
    }
    for (const r of roles) probs[r] /= sum;
    return probs;
    } finally {
      _status._smartRoleProbsCalc = false;
    }
  }
  smartBeliefKey(viewer) {
    // 只用阶段级信息：手牌数/牌堆数会被“每次出牌、每张牌进出处理区”改写，
    // 一旦进 key 就会让信念在 get.effect 里被反复重建，造成每次出牌卡半秒。
    const parts = [game.roundNumber || 0, game.phaseNumber || 0];
    let alive = 0;
    for (const p of game.players) {
      const isAlive = p && typeof p.isAlive === "function" ? (p.isAlive() ? 1 : 0) : 1;
      if (isAlive) alive++;
      parts.push(p && p.playerid || "?", isAlive, p && p.hp);
    }
    parts.push("a" + alive);
    return parts.join("|");
  }
  smartBelief(viewer) {
    viewer = viewer || game.me;
    if (!viewer || !game || !game.players) return null;
    const key = get.smartBeliefKey(viewer);
    const store = get._smartBeliefStore || (get._smartBeliefStore = {});
    const vid = viewer.playerid || viewer.name;
    const slot = store[vid];
    if (slot && slot.key === key) return slot;
    if (_status._smartBeliefCalc) return null;
    _status._smartBeliefCalc = true;
    try {
      const pool = get.smartUnknownPool(viewer);
      const roles = {};
      const hand = {};
      const watch = ["sha", "shan", "tao", "jiu", "wuxie"];
      for (const p of game.players) {
        roles[p.playerid] = get.smartRoleProbs(viewer, p);
        hand[p.playerid] = {};
        for (const name of watch) {
          hand[p.playerid][name] = {
            p: get.smartCardOdds(p, name, viewer),
            ev: get.smartCountEstimate(p, name, viewer)
          };
        }
      }
      const belief = {
        viewer,
        key,
        round: game.roundNumber || 0,
        pool,
        roles,
        hand,
        publicCounts: {
          zhu: get.smartPublicRoleCount(viewer, "zhu"),
          zhong: get.smartPublicRoleCount(viewer, "zhong"),
          fan: get.smartPublicRoleCount(viewer, "fan"),
          nei: get.smartPublicRoleCount(viewer, "nei")
        },
        census: {
          deck: ui.cardPile && ui.cardPile.childNodes.length || 0,
          discard: ui.discardPile && ui.discardPile.childNodes.length || 0
        }
      };
      get._smartBelief = belief;
      store[vid] = belief;
      return belief;
    } finally {
      _status._smartBeliefCalc = false;
    }
  }
  smartEquipValue(player) {
    let v = 0;
    try {
      for (const pos of ["equip1", "equip2", "equip3", "equip4", "equip5"]) {
        const c = player.getEquip(pos);
        if (!c) continue;
        if (pos === "equip1") v += 1.1;
        else if (pos === "equip2") v += 0.9;
        else v += 0.55;
      }
    } catch (e) {
    }
    return v;
  }
  smartDelayPressure(player) {
    let v = 0;
    try {
      for (const c of player.getCards("j") || []) {
        if (c.name === "lebu") v += 1.2;
        else if (c.name === "bingliang") v += 1.0;
        else if (c.name === "shandian") v += 0.45;
      }
    } catch (e) {
    }
    return v;
  }
  smartMaterial(player, probs) {
    const alive = typeof player.isAlive === "function" ? player.isAlive() : player.hp > 0;
    const hp = Math.max(0, player.hp) / Math.max(1, player.maxHp);
    const hand = Math.min(1.5, (typeof player.countCards === "function" ? player.countCards("h") : 0) / Math.max(1, player.maxHp));
    const equip = Math.min(1.5, get.smartEquipValue(player) / 2);
    const delay = get.smartDelayPressure(player);
    let s = get.smartW("alive", 0.24) * (alive ? 1 : 0) + get.smartW("hp", 0.24) * hp + get.smartW("hand", 0.18) * hand + get.smartW("equip", 0.16) * equip - get.smartW("delay", 0.1) * delay;
    if (player === game.zhu) {
      const zhuRisk = (1 - hp) * get.smartW("zhuRisk", 0.18) + (hand <= 0.05 ? 0.12 : 0);
      s -= zhuRisk;
    }
    return Math.max(0, s);
  }
  smartRoleUtility(viewer) {
    viewer = viewer || game.me;
    const belief = get.smartBelief(viewer);
    if (!belief) return 0;
    const selfId = get.smartKnowId(viewer, viewer);
    const balance = get.smartSituation(viewer);
    if (selfId === "nei") {
      const own = get.smartMaterial(viewer, belief.roles[viewer.playerid]);
      return Math.max(-1, Math.min(1, -Math.abs(balance) * 0.8 + own * 0.35));
    }
    if (selfId === "fan") return -balance;
    return balance;
  }
  /**
   * 观察者局势值：正数表示主忠方占优，负数表示反贼方占优。
   * 身份未知者不再按真实底牌分组，而是按身份后验概率分摊到各方。
   */
  smartSituation(viewer) {
    viewer = viewer || game.me;
    if (lib.smartAI === false || !game || !game.zhu || !game.players || !viewer) return 0;
    const bkey = get.smartBeliefKey(viewer);
    const cache = get._smartSitCache || (get._smartSitCache = {});
    const vid = viewer.playerid || viewer.name;
    const c = cache[vid];
    if (c && c.key === bkey) return c.value;
    if (_status._smartSituationCalc) return 0;
    _status._smartSituationCalc = true;
    try {
      // 修132（用户口径）：局势值按"真实还剩多少人"算 —— 身份配额是公开的（8 人局 1 主 2 忠 4 反 1 内），
      // 阵亡身份全场公开，所以 主忠存活 = 活主 + (配额忠 − 已死忠)，反贼存活 = 配额反 − 已死反。
      // 开局 (3−4)/3 = −0.33（反略占优），死一个反变成 0。不再用信念后验（那时 mass=0，永远返回 0）。
      let nb132 = null;
      try {
        nb132 = get.smartNeiBalance(viewer);
      } catch (e) {
        nb132 = null;
      }
      if (!nb132 || ((nb132.mainAlive || 0) + (nb132.rebelAlive || 0)) <= 0) return 0;
      const val = Math.max(-1, Math.min(1, nb132.bias || 0));
      cache[vid] = { key: bkey, value: val };
      return val;
    } finally {
      _status._smartSituationCalc = false;
    }
  }
  /**
   * 全局局势（不夹 ±1 的粗粒度值）：>0 主忠占优，<0 反贼占优。
   * 修72：card/standard.js 的闪电 AI 会调 get.situation()，但这个函数在本分支里从未定义过，
   * 一旦走到该分支就抛 TypeError: get.situation is not a function（3.0.18 及以前一直存在）。
   * 口径与 smartSituation 一致，只是不做 ±1 夹取，乘 2 让"明显优势"能越过 ±1 门槛。
   */
  situation(viewer) {
    viewer = viewer || game.me;
    if (lib.smartAI === false || !game || !game.zhu || !game.players || !viewer) return 0;
    try {
      // 修132（用户口径）：与 smartSituation 同口径，用"真实还剩多少人"的局势平衡，
      // 不再用信念后验（开局后验全 0 时旧式直接返回 0）。不做 ±1 夹取，乘 2。
      let nb133 = null;
      try {
        nb133 = get.smartNeiBalance(viewer);
      } catch (e) {
        nb133 = null;
      }
      if (!nb133 || ((nb133.mainAlive || 0) + (nb133.rebelAlive || 0)) <= 0) return 0;
      const val = (nb133.bias || 0) * 2;
      return isFinite(val) ? val : 0;
    } catch (e) {
      return 0;
    }
  }
  smartTargetedNames() {
    return ["sha", "juedou", "huogong", "shunshou", "guohe", "lebu", "bingliang", "qizha"];
  }
  smartAoeNames() {
    return ["nanman", "wanjian", "luanwu"];
  }
  smartTurnKey(player) {
    if (!player || !game || !game.players) return "";
    // 阶段级 key：手牌数每出一张牌都会变，若进 key 会导致每个出牌动作都重算整套搜索。
    return (player.playerid || player.name) + "@" + get.smartBeliefKey(player);
  }
  /**
   * 搜索内部使用的轻量牌序分：不进入 get.order，避免 get.order → smartBeam → 本函数 → get.order 的无限递归。
   */
  smartQuickOrder(card, player) {
    if (!card) return 0;
    const name = card.name;
    let bonus = 0;
    if (name === "wuzhong") bonus = 6.5;
    else if (name === "tao") bonus = 6;
    else if (name === "sha") bonus = 5;
    else if (name === "nanman" || name === "wanjian") bonus = 4.5;
    else if (name === "lebu" || name === "bingliang" || name === "shandian") bonus = 4;
    else if (name === "guohe" || name === "shunshou" || name === "juedou" || name === "huogong" || name === "tiesuo") bonus = 3.5;
    else if (name === "jiu") bonus = 3;
    else if (name === "shan") bonus = 1.2;
    let base = 0;
    try {
      base = get.value(card, player) || 0;
    } catch (e) {
      base = 0;
    }
    return bonus + Math.min(3, base / 2);
  }
  smartCandidateActions(player) {
    if (!player || !game || !game.players) return [];
    if (_status._smartCandCalc) return [];
    const custKey = get.smartTurnKey(player);
    const cachedCand = get._smartCandCache;
    if (cachedCand && cachedCand.key === custKey) return cachedCand.list;
    _status._smartCandCalc = true;
    try {
    let hand = [];
    try {
      hand = player.getCards("h") || [];
    } catch (e) {
      hand = [];
    }
    if (hand.length > 10) hand = hand.slice(0, 10);
    const targeted = get.smartTargetedNames();
    const aoe = get.smartAoeNames();
    const list = [];
    let aliveOthers = game.players.filter((p) => p && p !== player && typeof p.isAlive === "function" && p.isAlive());
    // 目标裁剪：先按“血量低 + 敌意高”粗排，只对前 4 个目标做完整 get.effect，
    // 避免 8 人局每张杀都算 7 次 effect。
    if (aliveOthers.length > 3) {
      aliveOthers = aliveOthers
        .map((p) => {
          let att = 0;
          try {
            att = get.attitude(player, p) || 0;
          } catch (e) {
            att = 0;
          }
          return { p, k: (p.hp || 0) * 2 + att };
        })
        .sort((a, b) => a.k - b.k)
        .slice(0, 3)
        .map((o) => o.p);
    }
    for (const card of hand) {
      if (!card || !card.name) continue;
      const needTarget = targeted.indexOf(card.name) >= 0;
      const isAoe = aoe.indexOf(card.name) >= 0;
      const targets = needTarget ? aliveOthers : [null];
      for (const target of targets) {
        try {
          if (target && typeof player.canUse === "function" && !player.canUse(card, target, false)) continue;
        } catch (e) {
        }
        let score = 0;
        try {
          score = target ? get.effect(target, card, player, player) || 0 : get.smartQuickOrder(card, player) || 0;
        } catch (e) {
          score = 0;
        }
        list.push({
          card,
          target,
          score,
          name: card.name,
          kind: isAoe ? "aoe" : get.type(card) || "card"
        });
      }
    }
    list.sort((a, b) => b.score - a.score);
    const cfg = get.smartConfig();
    const out = list.slice(0, cfg.searchBudget);
    get._smartCandCache = { key: custKey, list: out };
    return out;
    } finally {
      _status._smartCandCalc = false;
    }
  }
  smartBeam(player) {
    if (_status._smartBeamCalc) return { best: null, ranking: [] };
    _status._smartBeamCalc = true;
    try {
    const cached = get._smartBeamCache;
    const cacheKey = get.smartTurnKey(player);
    if (cached && cached.key === cacheKey) return cached.result;
    const first = get.smartCandidateActions(player);
    if (!first.length) return { best: null, ranking: [] };
    const gamma = 0.55;
    let ranking;
    {
      ranking = first.map((action) => {
        const remaining = first.filter((other) => other.card !== action.card);
        const follow = remaining[0] || { score: 0, target: null, name: "" };
        let synergy = 0;
        if (action.target && follow.target && action.target === follow.target) {
          if ((action.name === "guohe" || action.name === "shunshou") && get.tag(follow.card, "damage")) synergy += 1.4;
          if (action.name === "tiesuo" && follow.card && follow.card.nature) synergy += 1.2;
        }
        if (action.name === "jiu" && follow.name === "sha") synergy += 1;
        return { ...action, follow, total: action.score + gamma * follow.score + synergy };
      });
      ranking.sort((a, b) => b.total - a.total);
    }
    const result = { best: ranking[0], ranking };
    get._smartBeamCache = { key: cacheKey, result };
    return result;
    } finally {
      _status._smartBeamCalc = false;
    }
  }
  smartKillLine(player, target) {
    const res = { pKill: 0, ev: 0, parts: [] };
    if (!player || !target || !target.hp) return res;
    let hand = [];
    try {
      hand = player.getCards("h") || [];
    } catch (e) {
      hand = [];
    }
    const dmg = get.smartKillDamage(player, target, hand);
    const pShan = get.smartCardOdds(target, "shan", player);
    const pSha = get.smartCardOdds(target, "sha", player);
    const pTao = get.smartCardOdds(target, "tao", player);
    const pWuxie = get.smartCardOdds(target, "wuxie", player);
    for (const card of hand) {
      if (!card || ["sha", "juedou", "huogong"].indexOf(card.name) < 0) continue;
      const pResp = card.name === "huogong" ? pWuxie : card.name === "juedou" ? pSha : pShan;
      const hit = 1 - pResp;
      const ev = hit * (1 - pTao) * (1 - pWuxie * 0.5);
      res.parts.push({ card: card.name, hit, save: pTao, ev });
      res.ev += ev;
    }
    if (dmg >= target.hp) res.pKill = Math.max(0, Math.min(0.95, res.ev));
    return res;
  }
  smartDelayEV(player, card) {
    const out = { target: null, ev: 0 };
    if (!player || !card) return out;
    const enemies = game.players.filter((p) => { if (!p || p === player) return false; if (typeof p.isAlive === "function" && !p.isAlive()) return false; if (get.smartIsFoe(player, p)) return true; try { return (get.attitude(player, p) || 0) < 0; } catch (e) { return false; } });
    for (const target of enemies) {
      let judges = 0;
      try {
        judges = target.countCards("j");
      } catch (e) {
        judges = 0;
      }
      if (judges > 0) continue;
      let ev = 0;
      const handNum = target.countCards("h");
      if (card.name === "lebu") ev = (1.8 + get.smartEquipValue(target) + handNum / Math.max(1, target.maxHp)) * 0.7;
      else if (card.name === "bingliang") ev = (1.4 + handNum / Math.max(1, target.maxHp)) * 0.7;
      else if (card.name === "shandian") ev = 0.25;
      if (ev > out.ev) out = { target, ev };
    }
    return out;
  }
  smartTeamPlan(player) {
    const version = [game.roundNumber || 0, game.phaseNumber || 0].concat(game.players.map((p) => [p.name, p.hp, p.countCards && p.countCards("h"), p.countCards && p.countCards("j")].join(":"))).join("|");
    if (game._smartTeamPlan && game._smartTeamPlan.version === version) return game._smartTeamPlan;
    const enemies = game.players.filter((p) => p && p !== player && typeof p.isAlive === "function" && p.isAlive() && get.smartIsFoe(player, p));
    const focus = enemies.slice().sort((a, b) => a.hp - b.hp)[0] || null;
    const allies = game.players.filter((p) => p && typeof p.isAlive === "function" && p.isAlive() && !get.smartIsFoe(player, p));
    const saver = allies.slice().sort((a, b) => b.countCards("h") - a.countCards("h"))[0] || player;
    const wuxieHolder = allies.slice().sort((a, b) => b.countCards("h") - a.countCards("h"))[0] || player;
    let delayRemover = null;
    for (const p of allies) {
      if ((p.getCards("j") || []).length) {
        delayRemover = p;
        break;
      }
    }
    game._smartTeamPlan = { version, focus, saver, wuxieHolder, delayRemover, notes: [] };
    return game._smartTeamPlan;
  }
  smartOpponentModel(viewer, target) {
    const belief = get.smartBelief(viewer);
    let aggression = 0, control = 0, damageTaken = 0;
    try {
      for (const round of _status.globalHistory || []) {
        for (const evt of round.useCard || []) {
          if (!evt || evt.player !== target) continue;
          if (evt.card && get.tag(evt.card, "damage")) aggression++;
          if (evt.card && get.type(evt.card) === "trick") control++;
        }
        for (const evt of round.damage || []) {
          if (!evt) continue;
          if (evt.player === target) aggression++;
          if (evt.target === target) damageTaken++;
        }
      }
    } catch (e) {
    }
    return {
      target,
      roles: belief && belief.roles[target.playerid] || {},
      hand: belief && belief.hand[target.playerid] || {},
      aggression,
      control,
      damageTaken,
      tempo: (game.roundNumber || 0) - (target.joinRoundNumber || 0)
    };
  }
  smartLcg(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  smartEntropy(probs) {
    let h = 0;
    for (const k in probs) {
      const p = probs[k];
      if (p > 0) h -= p * Math.log(p);
    }
    return h;
  }
  smartActionKey(action) {
    return [action.name, action.target && action.target.playerid || action.target && action.target.name || "-"].join("|");
  }
  smartMCTS(player, iterations) {
    if (_status._smartMCTSCalc) return { best: null, root: null, iterations: 0 };
    _status._smartMCTSCalc = true;
    try {
    const cacheKey = get.smartTurnKey(player);
    const cached = get._smartMCTSCache;
    if (cached && cached.key === cacheKey && cached.iterations === (iterations || get.smartConfig().searchBudget)) return cached.result;
    const actions = get.smartCandidateActions(player);
    if (!actions.length) return { best: null, root: null, iterations: 0 };
    const cfg = get.smartConfig();
    iterations = iterations || cfg.searchBudget;
    const baseUtility = get.smartRoleUtility(player);
    const root = { action: null, parent: null, children: [], visits: 0, value: 0, depth: 0, used: new Set() };
    const ucb = (node, parentVisits) => node.visits ? node.value / node.visits + Math.SQRT2 * Math.sqrt(Math.log(parentVisits) / node.visits) : Infinity;
    {
      for (let i = 0; i < iterations; i++) {
        let node = root;
        while (node.children.length && node.visits) {
          node = node.children.slice().sort((a, b) => ucb(b, node.visits) - ucb(a, node.visits))[0];
        }
        const available = actions.filter((a) => !node.used.has(get.smartActionKey(a)));
        if (available.length) {
          const action = available[i % available.length];
          const used = new Set(node.used);
          used.add(get.smartActionKey(action));
          node = { action, parent: node, children: [], visits: 0, value: 0, depth: node.depth + 1, used };
          node.parent.children.push(node);
        }
        let rolloutValue = node.action ? node.action.score : 0;
        const used = new Set(node.used);
        for (let depth = 1; depth <= 3; depth++) {
          const remain = actions.filter((a) => !used.has(get.smartActionKey(a)));
          if (!remain.length) break;
          const pick = remain[(i + depth) % remain.length];
          rolloutValue += pick.score * Math.pow(0.6, depth);
          used.add(get.smartActionKey(pick));
        }
        let reward = Math.max(-1, Math.min(1, baseUtility + rolloutValue / 10));
        let cur = node;
        while (cur) {
          cur.visits++;
          cur.value += reward;
          cur = cur.parent;
        }
      }
    }
    root.children.sort((a, b) => b.visits - a.visits);
    const result = { best: root.children[0] && root.children[0].action, root, iterations };
    get._smartMCTSCache = { key: cacheKey, iterations, result };
    return result;
    } finally {
      _status._smartMCTSCalc = false;
    }
  }
  smartSelfPlaySim(seed, maxRounds) {
    const rand = get.smartLcg(seed);
    maxRounds = maxRounds || 30;
    const players = Array.from({ length: 4 }, (_, i) => ({ id: i, score: 0, choices: 0, entropy: 0 }));
    const rounds = [];
    for (let round = 0; round < maxRounds; round++) {
      const rec = { round, choices: [] };
      for (const p of players) {
        const action = rand() * 2 - 0.5 + p.score * 0.03;
        p.score += action;
        p.choices++;
        const probs = { a: rand(), b: rand(), c: rand() };
        const sum = Object.values(probs).reduce((x, y) => x + y, 0);
        for (const k in probs) probs[k] /= sum;
        p.entropy = get.smartEntropy(probs);
        rec.choices.push({ player: p.id, action, entropy: p.entropy });
      }
      rounds.push(rec);
    }
    const winner = players.slice().sort((a, b) => b.score - a.score)[0].id;
    return { seed, winner, rounds: maxRounds, players, roundsRecord: rounds };
  }
  smartLongTermMetrics(seedStart, cases) {
    cases = cases || 100;
    const wins = {};
    let entropy = 0, choices = 0;
    for (let seed = seedStart || 1; seed < (seedStart || 1) + cases; seed++) {
      const sim = get.smartSelfPlaySim(seed, 20);
      wins[sim.winner] = (wins[sim.winner] || 0) + 1;
      for (const p of sim.players) {
        entropy += p.entropy;
        choices += p.choices;
      }
    }
    return {
      cases,
      winRates: Object.fromEntries(Object.entries(wins).map(([k, v]) => [k, v / cases])),
      meanEntropy: entropy / Math.max(1, choices),
      meanChoices: choices / cases
    };
  }
  /**
   * 弃牌阶段的"摆烂"记录：手里能争胜的牌主动扔掉。
   * 残血弃桃 +2；弃掉两张以上杀且攻击范围内有敌对目标 +1.5；弃无懈 +1。
   * 分数记在 storage.smartTraitor.extra，与历史统计相加，不清零。
   */
  /**
   * 修30：局面是否已经明朗。公开身份（主公、已死、亮明）够 3 人，或已明反贼够 2 人，才算秩序成型。
   * 开局一两轮谁都不知道身份时不记这项，避免"该不该出手"根本无从判断时被冤枉。
   */
  smartSidesClear(player) {
    if (!game || !game.players || !player) return false;
    let known = 0, fanKnown = 0, shown = 0, deadCount = 0;
    try {
      for (const p of game.players) {
        if (!p || p === player) continue;
        // 死者身份是全场公开的，必须计入已明朗人数；否则活人越少越判不出明朗
        const dead = typeof p.isAlive === "function" && !p.isAlive();
        if (dead) deadCount++;
        let id = "";
        try {
          id = get.smartKnowId(player, p);
        } catch (e) {
          id = "";
        }
        if (!id && dead) id = p.identity || "";
        if (id) {
          known++;
          if (id === "fan") fanKnown++;
          continue;
        }
        // 身份没亮，但已经"露得差不多"了（行为暴露度），也算局面成型
        const shownV = p.ai && typeof p.ai.shown === "number" ? p.ai.shown : 0;
        if (shownV >= 0.6) shown++;
      }
      if (game.zhu && game.zhu !== player) known++;
    } catch (e) {
    }
    const clearSeat = known + shown;
    return known >= 3 || fanKnown >= 2 || clearSeat >= 3 || deadCount >= 2;
  }
  /**
   * 修34：反贼还剩几个（只数"已经知道是反贼"的活人）。
   * 旧写法 smartPublicRoleCount 把死者也算进去，导致"反贼还有没有"永远是"还有"。
   */
  smartFansLeft(viewer) {
    if (!game || !game.players) return 0;
    let n = 0;
    for (const p of game.players) {
      if (!p) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      let id = "";
      try {
        id = get.smartKnowId(viewer || game.me, p);
      } catch (e) {
        id = "";
      }
      if (id === "fan") n++;
    }
    return n;
  }
  /**
   * 修104：反贼配额还剩几个"没露面"的（公开信息推断，不读底牌）。
   * 已露面 = 自己（反贼当然知道自己是反）+ 已亮明/行为上确认的反 + 已阵亡且身份公开的反。
   * 配额查身份配比表。返回 0 表示"反贼已经凑够人数"，剩下未知的人必然不是反。
   * 病根（伊籍局）：贾诩(反) 座7，顺手范围内只有伊籍(内、当队友) 和大乔(忠、0 分路人)，
   * 于是"范围内没有敌人"直接弃掉两张顺手。贾诩视角姜维/曹操/孙尚香都已经公开打主，
   * 加上自己正好 4 个反，配额已满 —— 大乔必然不是反，顺手就该顺她。
   * 修93 那条用 smartFansLeft（已知活反数）当"剩余未知反"，方向是反的：
   * 已知活反越多它越大，配额打满时反而不触发。
   */
  smartFanUnseen(viewer) {
    if (!game || !game.players) return 99;
    const quota = get.smartFanQuota();
    if (!quota) return 99;
    const me = viewer || game.me;
    let known = 0;
    try {
      if (get.smartSideOf(me) === "F") known++;
    } catch (e) {
    }
    for (const p of game.players) {
      if (!p || p === me) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      let hit = false;
      try {
        if (get.smartKnowId(me, p) === "fan") hit = true;
      } catch (e) {
      }
      if (!hit) {
        try {
          if (get.smartIsMate(me, p, true)) hit = true;
        } catch (e) {
        }
      }
      if (hit) known++;
    }
    try {
      known += get.smartFanDeadTally(me) || 0;
    } catch (e) {
    }
    return Math.max(0, quota - known);
  }
  /** 修34：这局配几个反贼——查身份配比表，不读活人的底牌。 */
  smartFanQuota() {
    if (!game || !game.players) return 0;
    try {
      // 本作阵亡角色会被移出 game.players，人数会越打越少，所以配额要按"见过的最大人数"算
      // 修42：只数 players 会在减员后把 8 人局算成 5 人局，配额跟着缩水；把 game.dead 一起算上。
      const ids = new Set();
      for (const p of (game.players || []).concat(game.dead || [])) {
        if (!p) continue;
        ids.add(p.playerid != null ? "p" + p.playerid : "n" + (p.name || "?"));
      }
      const n = ids.size || (game.players || []).length;
      const maxN = Math.max(n, game._smartFanMaxN || 0) || n;
      game._smartFanMaxN = maxN;
      if (!game._smartFanQuotaCache || game._smartFanQuotaN !== maxN) {
        const list = get.identityList(maxN) || [];
        game._smartFanQuotaCache = list.filter((id) => id === "fan").length;
        game._smartFanQuotaN = maxN;
      }
      return game._smartFanQuotaCache || 0;
    } catch (e) {
      return 0;
    }
  }
  /**
   * 修34：已经确认出局的反贼人数。阵亡角色会被移出 game.players，
   * 所以用一个"见过的角色"登记表：身份是反贼、人已经不在了，就记一个。
   */
  smartFanDeadTally(viewer) {
    if (!game) return 0;
    const seen = game._smartSeen || (game._smartSeen = {});
    const ids = {};
    // 修42：原来只扫 game.players。活着的反贼对 AI 是未知身份（smartKnowId 返回 null），
    // 标记不上 fan；等人一死又会被移出 players，从此再也扫不到 —— 登记表永远是空的，
    // smartFansWiped 也就永远 false，内奸收尾（修39）一次都进不去。
    // 死者身份全场公开，所以这里必须把 game.dead 一起扫。
    const lists = [];
    for (const p of game.players || []) if (p) lists.push(p);
    for (const p of game.dead || []) if (p) lists.push(p);
    for (const p of lists) {
      const id = p.playerid != null ? "p" + p.playerid : "n" + (p.name || "?");
      ids[id] = 1;
      let kid = "";
      try {
        kid = get.smartKnowId(viewer || game.me, p) || "";
      } catch (e) {
        kid = "";
      }
      const rec = seen[id] || (seen[id] = { fan: false, dead: false });
      // 修150a：阵亡/亮明的人身份全场公开，必须以公开身份为准，不能粘着活着时的推断。
      // 标潘凤局：内奸活着时被引擎定成 fan 记了 fan:true，死后公开 nei 仍被算死反 → 死反 4=配额 → 误判「反贼已清」。
      let pub150 = false;
      try {
        pub150 = !!(p.identityShown || (typeof p.isAlive === "function" && !p.isAlive()));
      } catch (e150) {
        pub150 = false;
      }
      if (pub150) {
        rec.fan = (kid === "fan" || p.identity === "fan");
      } else if (kid === "fan") {
        rec.fan = true;
      }
      if (typeof p.isAlive === "function" && !p.isAlive()) rec.dead = true;
    }
    let n = 0;
    for (const k in seen) {
      if (seen[k] && seen[k].fan && (seen[k].dead || !ids[k])) n++;
    }
    return n;
  }
  /**
   * 修34：反贼是不是已经打光了。死者身份全场公开，所以"死掉的反贼数达到了本局配额、
   * 且活着的反贼数为 0"是可公开推断的事实；反贼一清完，就该直接进"找内奸"阶段。
   */
  smartFansWiped(viewer) {
    const quota = get.smartFanQuota();
    if (quota <= 0) return false;
    if (get.smartFansLeft(viewer) > 0) return false;
    const deadFan = get.smartFanDeadTally(viewer);
    return deadFan >= quota;
  }
  /**
   * 修34：场上有没有"明确知道是敌人、而且够得着"的目标。
   * 只有这种局面下不出手才算摆烂；身份没亮、只是态度偏负的人不能当摆烂对象，
   * 否则忠臣弃牌也会被记成内奸行为（日志里大乔、陆逊各被记了 3 分）。
   */
  smartKnownFoeReachable(player) {
    if (!game || !game.players || !player) return false;
    // 修149：撤回修148 对这里的改动——只是不读别人的身份，自己的身份可以读。
    const self = player.identity === "fan" ? "F" : "M";
    const oldQuiet = _status.smartLogQuiet;
    _status.smartLogQuiet = true;
    try {
      for (const other of game.players) {
        if (!other || other === player) continue;
        if (typeof other.isAlive === "function" && !other.isAlive()) continue;
        let id = "";
        try {
          id = get.smartKnowId(player, other);
        } catch (e) {
          id = "";
        }
        // 修201（用户口径）：只认身份引擎当前定性/已亮明身份；取消公开立场 fallback，
        // 避免公开帮主但引擎尚未认作忠/反的人被另算成“明确敌人”。
        let side = "";
        if (id) side = id === "fan" ? "F" : id === "zhu" || id === "zhong" || id === "mingzhong" ? "M" : "";
        if (side !== (self === "M" ? "F" : "M")) continue;
        let inRange = true;
        try {
          inRange = typeof player.inRange === "function" ? player.inRange(other) : true;
        } catch (e) {
          inRange = true;
        }
        if (inRange) return true;
      }
      return false;
    } finally {
      _status.smartLogQuiet = oldQuiet;
    }
  }
  /**
   * 修48：反贼清完后，全场只认一个内奸（共识锁定），忠臣之间不再互相开火。
   * 旧逻辑 smartNeiSuspect 是"每个 AI 各算各的"：忠臣 A 算嫌疑时先把自己排除在外，
   * 于是把忠臣 B 定成内奸；忠臣 B 同样把 A 定成内奸 —— 两个人对打，真内奸在旁边看
   * （r1838 第13~16轮：反贼已清，王衍与谋刘赪互指内奸，火攻/杀/决斗轮着上，唐咨晾在一边）。
   * 这里只用公开信息（行为立场/弃牌/护主）算一份全场共用的名单，缓存到 game 上：
   * 同一时刻所有主忠拿到的是同一个人，最多"集火错人"，不会再出现互相开火。
   */
  smartNeiLock() {
    if (lib.smartAI === false || !game || !game.players || !game.zhu) return null;
    if (_status._smartNeiLockCalc) return null;
    let wiped = false;
    try {
      wiped = !!get.smartFansWiped(game.zhu);
    } catch (e) {
      wiped = false;
    }
    if (!wiped) {
      // 修43 提过登记表可能失灵，补一条：主公视角下场上已经没有反贼了，也算清场
      try {
        const nb = get.smartNeiBalance(game.zhu);
        if (nb && (nb.rebelAlive || 0) <= 0 && (nb.mainAlive || 0) > 0) wiped = true;
      } catch (e) {
      }
    }
    if (!wiped) return null;
    // 修56：局面已经终结（主忠胜/反贼胜）就别再算"谁是内奸"了，算出来的只会是残局噪声。
    try {
      if (game.over || (typeof _status !== "undefined" && _status.gameOver)) return null;
    } catch (e) {
    }
    // 修49：本轮已锁定的内奸若在轮内阵亡（反贼已清即局面终结），本轮不再改锁别人，
    // 否则 pool 里只剩主忠，会把一个忠臣锁成内奸，污染【内奸认定记录】与可疑统计。
    const prevLock = game._smartNeiLock;
    if (prevLock && prevLock.who && prevLock.round === (game.roundNumber || 0)) {
      let prevDead = false;
      try {
        prevDead = typeof prevLock.who.isAlive === "function" ? !prevLock.who.isAlive() : false;
      } catch (e) {
        prevDead = false;
      }
      if (prevDead) return null;
    }
    const pool = [];
    for (const p of game.players || []) {
      if (!p || p === game.zhu) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      pool.push(p);
    }
    if (!pool.length) return null;
    if (pool.length === 1) return pool[0];
    _status._smartNeiLockCalc = true;
    let rows;
    try {
      rows = pool.map((p) => {
        let score = 0, toss = 0, helper = 0, hard = 0, hardAlive = 0;
        let parts = null;
        try {
          score = get.smartTraitorScoreExcluding(p, null) || 0;
        } catch (e) {
          score = 0;
        }
        try {
          toss = Math.min(6, (p.storage && p.storage.smartToss && p.storage.smartToss.pts) || 0);
        } catch (e) {
          toss = 0;
        }
        try {
          parts = get.smartTraitorParts(p) || {};
          helper = parts.helper || 0;
        } catch (e) {
          parts = null;
          helper = 0;
        }
        // 修52：硬证据＝对主忠侧（主公/忠臣）的真伤害与控制，不含"弃牌""打过两边"这类软证据。
        try {
          const v = (parts && parts.v) || {};
          const totalRounds = (_status.globalHistory || []).length;
          for (const k in v) {
            const e = v[k];
            if (!e) continue;
            let d = 0, c = 0;
            if (e.side === "M") {
              d += e.dmg;
              c += e.ctrl;
            }
            const snap = e.bySide && e.bySide.M;
            if (snap) {
              const w = Math.exp(-Math.max(0, totalRounds - snap.round) / 3);
              d += snap.dmg * w;
              c += snap.ctrl * w;
            }
            hard += d + c * 0.5;
            // 修56：分开记"打的是活人"的那部分——打一个已经死了的人，不能当作现在锁他的理由。
            if (d + c > 0) {
              let tp = null;
              try {
                for (const q of (game.players || []).concat(game.dead || [])) {
                  if (q && (q.playerid || q.name) === k) {
                    tp = q;
                    break;
                  }
                }
              } catch (e) {
                tp = null;
              }
              const alive = tp && typeof tp.isAlive === "function" ? !!tp.isAlive() : true;
              if (alive) hardAlive += d + c * 0.5;
            }
          }
        } catch (e) {
          hard = 0;
          hardAlive = 0;
        }
        hard = Math.round(hard * 100) / 100;
        hardAlive = Math.round(hardAlive * 100) / 100;
        return { p: p, score: Math.round(score * 100) / 100, toss: toss, helper: helper, hard: hard, hardAlive: hardAlive };
      });
    } finally {
      _status._smartNeiLockCalc = false;
    }
    const ver = (game.roundNumber || 0) + "|" + rows.map((r) => (r.p.playerid || r.p.name) + ":" + r.score + ":" + r.toss + ":" + r.helper + ":" + r.hard).join(",");
    const cache = game._smartNeiLock;
    if (cache && cache.ver === ver) return cache.who;
    // 排序：嫌疑分高 > 弃牌分高 > 护主少（越不像忠）> 座位号小（固定裁决，保证全场同一人）
    rows.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.toss !== a.toss) return b.toss - a.toss;
      if (a.helper !== b.helper) return a.helper - b.helper;
      return (a.p.playerid || 0) - (b.p.playerid || 0);
    });
    // 修50：弱证据不出锁。0 证据时"锁定"等于瞎指认——r1875 锁族王广、r1884 锁曹羲、
    // r1894 锁阿尔达希尔，日志全是"嫌疑 0 / 弃牌 0 / 护主 0"，主忠转头把忠臣当内奸打。
    // 证据不足就不锁，退回"主忠互护"（见 smartAttitudeAdjustInner 的 floor）。
    const top = rows[0];
    if (top.score < 1 && top.toss === 0 && top.helper === 0) {
      try {
        const sKey = "s|" + (game.roundNumber || 0);
        game._smartNeiLockLog = game._smartNeiLockLog || {};
        if (!game._smartNeiLockLog[sKey]) {
          game._smartNeiLockLog[sKey] = 1;
          get.smartLogEvent("内奸锁定", game.zhu, "反贼已清但证据不足（最高嫌疑 " + top.score + " / 弃牌 " + top.toss + " / 护主 " + top.helper + "），本轮不锁定");
        }
      } catch (e) {
      }
      return null;
    }
    // 修52：锁定必须有"硬证据"——真的打过主公/忠臣（伤害或控制），而不是只扔了几张牌。
    // r1984：李世民 嫌疑 4.2 ＝ 弃牌 3 ＋ "打过两边"的 1.2，hard＝0，却被锁成内奸；
    // 主公对他的态度是 +9.70（全场最高），锁一开就把唯一的忠臣打死，内奸朱铁雄躺赢 17 轮。
    // 只有弃牌证据时，除非强到 ≥4（明显攥着攻击牌往出扔），否则不锁，退回主忠互护。
    // 修56：硬证据必须至少有一项指向"现在活着的主忠侧目标"。
    // 只打过一个已经死了的人，多半说明"当时全场都在围剿他"，那不是内奸独有的罪证：
    // 内奸孙尚香被打死后，卧龙（忠臣）的嫌疑全靠打她攒出来，pool 剔掉死者就把他锁成内奸。
    const topHardAlive = rows[0].hardAlive || 0;
    if (topHardAlive < 0.5 && rows[0].toss < 4) {
      try {
        const alKey = "a|" + (game.roundNumber || 0);
        game._smartNeiLockLog = game._smartNeiLockLog || {};
        if (!game._smartNeiLockLog[alKey]) {
          game._smartNeiLockLog[alKey] = 1;
          get.smartLogEvent("内奸锁定", game.zhu, "反贼已清但硬证据只指向已阵亡的人（围剿残留，活人硬证据 " + topHardAlive + " / 弃牌 " + rows[0].toss + "），本轮不锁定");
        }
      } catch (e) {
      }
      return null;
    }
    const topHard = rows[0].hard || 0;
    if (topHard < 0.5 && rows[0].toss < 4) {
      try {
        const hardKey = "h|" + (game.roundNumber || 0);
        game._smartNeiLockLog = game._smartNeiLockLog || {};
        if (!game._smartNeiLockLog[hardKey]) {
          game._smartNeiLockLog[hardKey] = 1;
          get.smartLogEvent("内奸锁定", game.zhu, "反贼已清但只弃牌、未真打主忠（硬证据 " + topHard + " / 弃牌 " + rows[0].toss + "），本轮不锁定");
        }
      } catch (e) {
      }
      return null;
    }
    const who = rows[0].p;
    game._smartNeiLock = { ver: ver, who: who, round: (game.roundNumber || 0) };
    try {
      const key = "l|" + (who.playerid || who.name) + "|" + (game.roundNumber || 0);
      game._smartNeiLockLog = game._smartNeiLockLog || {};
      if (!game._smartNeiLockLog[key]) {
        game._smartNeiLockLog[key] = 1;
        get.smartLogEvent("内奸锁定", game.zhu, "反贼已清，全场统一锁定 " + (get.translation(who) || who.name) + "（嫌疑 " + rows[0].score + " / 弃牌 " + rows[0].toss + " / 护主 " + rows[0].helper + "）");
      }
    } catch (e) {
    }
    return who;
  }
  /**
   * 修32：当前的"内奸"就是公开弃牌证据分最高的那个人——分高即认定，不再要求领先幅度。
   * 前提是局面已经明朗；并列最高（分不出谁高）时不认定。每次现算，不做缓存。
   */
  smartNeiSuspect(viewer) {
    if (lib.smartAI === false || !game) return null;
    viewer = viewer || game.me || null;
    if (!viewer) return null;
    // 修201（用户口径）：取消旧弃牌/嫌疑排行点名，内奸只认身份引擎的唯一当前内奸；反侧不点名。
    try {
      const side201s = get.smartSideOf(viewer);
      if (side201s === "M") {
        const eng201s = get.smartIdEngine();
        if (eng201s && eng201s.nei && eng201s.nei !== viewer) return eng201s.nei;
      }
    } catch (e201s) {
    }
    return null;
    // 以下旧实现保留但不再执行（修201只走上方唯一当前内奸）。
    // 这个方法会被 get.attitude 成百上千次调用，必须缓存 + 防递归
    if (_status._smartNeiSuspectCalc) return null;
    let ver = "";
    try {
      const list = (game.players || []).filter((p) => p).map((p) => {
        const alive = typeof p.isAlive === "function" && p.isAlive() ? 1 : 0;
        const toss = (p.storage && p.storage.smartToss && p.storage.smartToss.pts) || 0;
        // 缓存键只放便宜字段：身份亮没亮用公开记录里的标记，不在这里算行为立场（太重）
        let kid = "";
        try {
          kid = (p === viewer ? "" : (p.storage && p.storage.smartKnownId) || "") + "";
        } catch (e) {
          kid = "";
        }
        return (p.playerid || p.name || "?") + ":" + alive + ":" + toss + ":" + kid;
      });
      ver = (game.roundNumber || 0) + "|" + ((_status.globalHistory || []).length) + "|" + list.join(",");
    } catch (e) {
      ver = "";
    }
    const vid = viewer.playerid || viewer.name || "?";
    const cache = game._smartNeiSuspectCache || (game._smartNeiSuspectCache = {});
    const hit = cache[vid];
    if (hit && hit.ver === ver) return hit.val;
    _status._smartNeiSuspectCalc = true;
    try {
      const val = get._smartNeiSuspectBody(viewer);
      cache[vid] = { ver: ver, val: val };
      return val;
    } finally {
      _status._smartNeiSuspectCalc = false;
    }
  }
  _smartNeiSuspectBody(viewer) {
    // 修34：反贼打光了就不必再等"弃牌定案"证据，直接取当前嫌疑最高的人。
    let wiped = false;
    try {
      wiped = get.smartFansWiped(viewer);
    } catch (e) {
      wiped = false;
    }
    if (wiped) {
      // 修144：反清完后先问「内还活着吗」。内一死就没有人可点，剩下全是忠。
      // rpc0403 曹丕局 标潘凤(内) 已死，老兜底 alive.length===1 认了真忠 夏侯惇；
      // rpc0405 张角局 庞统(内) 已死，排行兜底认了真忠 公孙瓒。阵亡亮身份属公开信息。
      // 修148（用户口径②）：内死没死只看「死者公开翻出来的身份是不是内」，不靠推断；
      // 只要翻出来的内还没出现，就继续按嫌疑/排除法点名。阵亡者可能不在 game.players 里，补扫 game.dead。
      // 修150b：这道闸门必须排在修143 同步分支前面——标潘凤局标潘凤(内)已公开死亡，
      // 修143 却先 return 了 smartRankNei 的孙权（真反），内亡不点名永远走不到。
      let neiDead144 = false;
      try {
        const seen144 = {};
        for (const q144 of (game.players || []).concat(game.dead || [])) {
          if (!q144) continue;
          const k144 = q144.playerid || q144.name || "?";
          if (seen144[k144]) continue;
          seen144[k144] = 1;
          const dead144 = typeof q144.isAlive === "function" ? !q144.isAlive() : true;
          if (dead144 && q144.identity === "nei") { neiDead144 = true; break; }
        }
      } catch (e144) {
        neiDead144 = false;
      }
      if (neiDead144) {
        try { get.smartBump("neiDeadNoName144"); } catch (e144) {
        }
        return null;
      }
      // 修143：老的「弃牌/嫌疑最高者」和新的排除法点名叫两套口径，结论经常互相打架
      // （rpc0378 老路径认定真忠 荆神曹仁，新点名认定真内 族荀淑，主的态度被两边来回改）。
      // 现在统一以新点名为准，老路径只在点名给不出人时兜底。
      try {
        const lock143b = get.smartRankNei(viewer);
        if (lock143b && lock143b !== viewer && lock143b !== game.zhu) {
          try {
            get.smartBump("neiSuspectSync143");
          } catch (e143b) {
          }
          return lock143b;
        }
      } catch (e143b) {
      }
      // 修48：先取全场共识锁定的那一个，各算各的会算出一对互相指认的忠臣
      let lock = null;
      try {
        lock = get.smartNeiLock();
      } catch (e) {
        lock = null;
      }
      if (lock) return lock;
      const alive = [];
      for (const p of game.players || []) {
        if (!p || p === game.zhu || p === viewer) continue;
        if (typeof p.isAlive === "function" && !p.isAlive()) continue;
        alive.push(p);
      }
      if (alive.length === 1) return alive[0];
      if (!alive.length) return null;
      const rank = (p) => {
        let s = 0;
        try {
          s = get.smartTraitorScore(p) || 0;
        } catch (e) {
          s = 0;
        }
        const toss = (p.storage && p.storage.smartToss && p.storage.smartToss.pts) || 0;
        // 修166（用户口径）：兜底点名也按态度逆转次数排第一序。
        return [get.smartAttRev166(p) || 0, Math.round(s * 100) / 100, Math.min(6, toss)];
      };
      let best = null, bestKey = null, tie = false;
      for (const p of alive) {
        const [rv, s, t] = rank(p);
        if (!best) {
          best = p; bestKey = [rv, s, t]; tie = false;
          continue;
        }
        if (rv > bestKey[0] || (rv === bestKey[0] && (s > bestKey[1] || (s === bestKey[1] && t > bestKey[2])))) {
          best = p; bestKey = [rv, s, t]; tie = false;
        } else if (rv === bestKey[0] && s === bestKey[1] && t === bestKey[2]) {
          tie = true;
        }
      }
      if (!best) return null;
      if (bestKey[0] <= 0 && bestKey[1] <= 0 && bestKey[2] <= 0) return null;
      if (tie) return null;
      // 认定结果写进日志：反贼清完这一刻，谁被直接定成内奸、为什么
      try {
        const key = "w|" + (best.playerid || best.name) + "|" + (game.roundNumber || 0);
        game._smartNeiWiped = game._smartNeiWiped || {};
        if (!game._smartNeiWiped[key]) {
          game._smartNeiWiped[key] = 1;
          get.smartLogEvent("内奸认定", viewer, "反贼已清，直接认定 " + (get.translation(best) || best.name) + "（逆转 " + bestKey[0] + " / 嫌疑 " + bestKey[1] + " / 弃牌 " + bestKey[2] + "）");
        }
      } catch (e) {
      }
      return best;
    }
    let clear = false;
    try {
      clear = get.smartSidesClear(viewer);
    } catch (e) {
      clear = false;
    }
    if (!clear) return null;
    const list = [];
    for (const p of game.players || []) {
      if (!p || p === game.zhu) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      const pts = (p.storage && p.storage.smartToss && p.storage.smartToss.pts) || 0;
      if (pts > 0) list.push({ p: p, pts: pts });
    }
    if (!list.length) return null;
    list.sort((a, b) => b.pts - a.pts);
    if (!(list[0].pts > 0)) return null;
    if (list.length > 1 && list[0].pts === list[1].pts) return null;
    return list[0].p;
  }
  /**
   * 修173（用户口径）：本回合出牌阶段是否被跳过（乐不思蜀/兵粮寸断/技能等「打不了」）。
   * 不能只看 player.skipList：phaseUse 被跳过时 skipList 会当场消费掉，到弃牌阶段已经看不到。
   * 优先读 smartLogFlow 记录的阶段标记；读不到时回退扫描 game.log 的本回合阶段顺序。
   */
  smartTurnUseSkipped173(player) {
    if (!player || !game) return false;
    try {
      const sl = player.skipList;
      if (sl) {
        if (typeof sl.indexOf === "function" && sl.indexOf("phaseUse") >= 0) return true;
        if (typeof sl.has === "function" && sl.has("phaseUse")) return true;
      }
    } catch (e173s) {
    }
    const pk173 = get.smartIdKey(player);
    try {
      if (game._smartTurnCur === pk173 && game._smartTurnUseSeen !== pk173) return true;
    } catch (e173c) {
    }
    try {
      const nms173 = [];
      try { nms173.push(String(get.translation(player) || "")); } catch (e173n) {
      }
      nms173.push(String(player.name || ""));
      const names173 = nms173.filter((x, i, a) => x && a.indexOf(x) === i);
      const logs173 = (game.log || []).map((x) => String(x).replace(/<[^>]*>/g, "").replace(/^\s*\[[^\]]*\]\s*/, ""));
      for (let i173 = logs173.length - 1; i173 >= Math.max(0, logs173.length - 160); i173--) {
        const t173 = logs173[i173];
        const who173 = names173.find((n) => t173.indexOf(n) === 0) || "";
        if (!who173) continue;
        if (t173.indexOf(who173 + "进入了出牌阶段") >= 0) return false;
        if (t173.indexOf(who173 + "进入了判定阶段") >= 0 || t173.indexOf(who173 + "的回合开始") >= 0) return true;
      }
    } catch (e173l) {
    }
    return false;
  }
  /**
   * 修30：弃牌定案——"明知道能打却把牌扔掉"。只在身份明朗、且场上确实有够得着的敌人时算。
   *   ① 弃攻击牌（杀/决斗/火攻/拆顺/乐兵）、本回合一张杀没出 → +3，等于直接认定；
   *   ② 弃团体牌（桃园/五谷/无懈）、且此前一直在帮主忠（helper≥1，即装忠）→ +2.5。
   * 一次定案、取最高分，不逐轮累加；记在 storage.smartToss，任何 AI 都能读。
   */
  smartNoteToss(player, cards) {
    if (lib.smartAI === false || !player || !player.storage || !game || !game.zhu) return;
    if (!cards || !cards.length) return;
    const dbg = (typeof _status !== "undefined" && _status) ? (_status.smartDebug || (_status.smartDebug = { items: [], events: [] })) : null;
    const tick = (k) => {
      if (!dbg) return;
      const t = dbg.toss || (dbg.toss = { checked: 0, unclear: 0, foe: 0, nocat: 0, pts: 0 });
      t[k] = (t[k] || 0) + 1;
    };
    tick("checked");
    // 修76：被判乐（或其它技能）跳过出牌阶段的人，手里的杀根本打不出去——
    // 弃牌阶段扔掉是规则强制，不是"攥着攻击牌装忠"。
    // r2169 实测：TW张宁(忠) 第2轮判定青釭剑♠6，乐生效跳过出牌阶段，被迫弃杀×3+诸葛连弩，
    // smartNoteToss 记 3 分 → 反贼清完时她成了"全场共识内奸"（嫌疑最高的那个）→
    // 王皑(忠) 按内奸定格把她打成 −2.50，直接火攻。整条链上唯一的事实是"她这回合被乐了"。
    // 修173：出牌阶段被跳过（乐/兵/技能等「打不了」）时，弃牌阶段扔杀不是“能打不打”，整条不计分。
    try {
      if (get.smartTurnUseSkipped173(player)) { tick("skipUse"); return; }
    } catch (e173t) {
    }
    try {
      if (player.skipList && player.skipList.indexOf("phaseUse") >= 0) { tick("skipUse"); return; }
    } catch (e) {
    }
    // 修34：反贼打光了以后"该打谁"已经没有公认答案，再按弃攻击牌记分只会冤枉活着的忠臣。
    let wiped = false;
    try {
      wiped = get.smartFansWiped(player);
    } catch (e) {
      wiped = false;
    }
    if (wiped) { tick("post"); return; }
    let clear = false;
    try {
      clear = get.smartSidesClear(player);
    } catch (e) {
      clear = false;
    }
    if (!clear) { tick("unclear"); return; }
    // 修38：已经有明确反贼行为的人（打过主公、或被公开成反）——他惜杀是战术，不是内奸装忠。
    // 内奸伪装的典型特征是"一直不出手"，跟明反"打不动/没闪就先不打"完全是两回事。
    // 修201（用户口径）：反贼本人弃攻击牌不算摆烂/内奸证据；按本人真实身份豁免，不再依赖“已公开打主”的立场推断。
    try {
      let ownSide201 = "";
      try { ownSide201 = get.smartSideOf(player) || ""; } catch (e201o) { ownSide201 = ""; }
      if (ownSide201 === "F" || player.identity === "fan" || player.identity === "mingfan") { tick("fan"); return; }
    } catch (e201f) {
    }
    // 修34：必须是"明确知道是敌人、而且够得着"，按态度猜出来的敌人不算。
    let foe = false;
    try {
      foe = !!get.smartKnownFoeReachable(player);
    } catch (e) {
      foe = false;
    }
    if (!foe) { tick("foe"); return; }
    const ATK = ["sha", "huosha", "leisha", "bingsha", "jueduo", "huogong", "jiedao", "qizha", "shunshou", "guohe", "lebu", "bingliang"];
    const GROUP = ["taoyuan", "wugu"];
    const names = cards.map((c) => c && c.name || "").filter(Boolean);
    if (!names.length) return;
    const atk = names.filter((n) => ATK.indexOf(n) >= 0);
    const grp = names.filter((n) => GROUP.indexOf(n) >= 0);
    if (!atk.length && !grp.length) { tick("nocat"); return; }
    let pts = 0, reason = "";
    try {
      if (atk.length && get.smartPhaseShaUsed(player) <= 0) {
        pts = 3;
        reason = "弃攻击牌不打人";
      }
    } catch (e) {
    }
    if (grp.length && pts < 2.5) {
      let helper = 0;
      try {
        const parts = get.smartTraitorParts(player);
        helper = parts && parts.helper || 0;
      } catch (e) {
        helper = 0;
      }
      // 修34：桃园/五谷要看"真打出去对谁好"。敌方人多、敌方更残，打出去本来就亏，
      // 弃掉是正确打法，不能算内奸行为；只有"打给我是赚的却扔掉"才可疑。
      let goodGroup = 0;
      for (const c of cards) {
        if (!c || GROUP.indexOf(c.name) < 0) continue;
        let gs = 0;
        try {
          gs = get.smartGroupCardScore(c, player) || 0;
        } catch (e) {
          gs = 0;
        }
        if (gs > 0) goodGroup++;
      }
      if (helper >= 1 && goodGroup > 0) {
        pts = 2.5;
        reason = "装忠却弃掉对自己有利的团体牌";
      }
    }
    if (!pts) return;
    tick("pts");
    const st = player.storage.smartToss || (player.storage.smartToss = { pts: 0, reason: "", round: 0 });
    if (st.pts >= 6) return;
    // 修31：累加而不是取最高——同一个人反复"明知道能打却扔牌"，嫌疑要能堆起来
    st.pts = Math.min(6, Math.round((st.pts + pts) * 100) / 100);
    st.reason = reason;
    st.round = game.roundNumber || 0;
    st.hits = (st.hits || 0) + 1;
    try {
      if (get.smartLogEvent) get.smartLogEvent("弃牌认定", player, reason + "（" + names.map((n) => get.translation(n) || n).join("、") + "，+" + pts + " 分）");
    } catch (e) {
    }
  }
  /**
   * 修172（用户口径）：本回合是否已经做过「明显倾向行为」。
   * 只认当前回合里公开、带明确目标的站边动作：打/控忠主或反、桃救忠主/反、铁索连/解已定性目标等；
   * 无中生有、摸牌、装备、无明确目标或目标身份未定的动作不算表态。
   * 只看公开推断身份（主公公开；其余读引擎/公开行为立场），不读真实底牌。
   */
  smartTurnHasStance172(player) {
    if (!player || !game) return false;
    try {
      const pk172 = get.smartIdKey(player);
      if (game._smartTurnCur && game._smartTurnCur !== pk172) return false;
      const hist172 = (typeof _status !== "undefined" && _status.globalHistory) || [];
      const cur172 = hist172[hist172.length - 1] || {};
      let eng172 = null;
      try { eng172 = get.smartIdEngine ? get.smartIdEngine() : null; } catch (x172e) { eng172 = null; }
      const sideOf172 = (tg172) => {
        if (!tg172 || tg172 === player) return "";
        if (tg172 === game.zhu) return "M";
        try {
          const rr172 = eng172 && eng172.role && eng172.role[get.smartIdKey(tg172)];
          if (rr172 === "fan") return "F";
          if (rr172 === "zhong" || rr172 === "mingzhong" || rr172 === "zhu") return "M";
        } catch (x172r) {
        }
        try {
          const es172 = get.smartEvidenceSide ? get.smartEvidenceSide(tg172) : "?";
          if (es172 === "M" || es172 === "F") return es172;
        } catch (x172s) {
        }
        return "";
      };
      const dir172 = {
        sha: 1, huosha: 1, leisha: 1, bingsha: 1, juedou: 1, huogong: 1, jiedao: 1, qizha: 1, jinglei: 1, tiaoxin: 1,
        guohe: 1, shunshou: 1, lebu: 1, bingliang: 1, tao: 1, tiesuo: 1
      };
      for (const e172 of (cur172.useCard || [])) {
        if (!e172 || e172.player !== player || !e172.card) continue;
        const nm172 = e172.card.name;
        if (!nm172 || !dir172[nm172]) continue;
        for (const tg172 of (e172.targets || [])) {
          if (sideOf172(tg172)) {
            try { get.smartBump("turnStanceHit172"); } catch (x172b) {
            }
            return true;
          }
        }
      }
      for (const e172 of (cur172.damage || [])) {
        if (!e172 || e172.source !== player) continue;
        if (sideOf172(e172.player)) {
          try { get.smartBump("turnStanceHit172"); } catch (x172d) {
          }
          return true;
        }
      }
      // 技能打人（非牌）：只查本轮的公开技能伤害记录。
      try {
        const sh172 = (game && game._smartSkillHits) || [];
        const byKey172 = {};
        for (const p172 of (game.players || []).concat(game.dead || [])) if (p172) byKey172[get.smartIdKey(p172)] = p172;
        for (const h172 of sh172) {
          if (!h172 || h172.s !== pk172) continue;
          if (h172.r != null && game.roundNumber != null && h172.r !== game.roundNumber) continue;
          const tg172 = byKey172[h172.t];
          if (tg172 && sideOf172(tg172)) return true;
        }
      } catch (x172k) {
      }
    } catch (x172) {
    }
    return false;
  }
  smartNoteDiscard(player, cards) {
    if (lib.smartAI === false || !player || !player.storage || !game || !game.zhu) return;
    // 修192：弃桃快照必须写在修172/173提前返回之前，否则本回合已表态/出牌阶段被跳过时
    // 根本没留下弃桃时的体力，后面的自检会误报“弃牌时并未残血”。
    try {
      const names192 = (cards || []).map((c) => c && c.name);
      if (names192.indexOf("tao") >= 0) {
        player.storage.smartTaoToss = { hp: player.hp, maxHp: player.maxHp, round: (game && game.roundNumber) || 0 };
      }
    } catch (e192) {
    }
    // 修172（用户口径）：本回合已经做过明显倾向行为（打忠主/打反/桃救/铁索等明确站边），
    // 回合结束弃多少牌都不记弃牌触发的行为；反之本回合没表过态，仍按原弃牌方向规则取证（不限弃牌张数）。
    let stance172 = false;
    try { stance172 = get.smartTurnHasStance172(player); } catch (e172) { stance172 = false; }
    if (stance172) {
      try { get.smartBump("discAfterStanceSkip172"); } catch (e172b) {
      }
      try {
        if (get.smartLogEvent) get.smartLogEvent("弃牌方向豁免", player, "本回合已表态，不计弃牌行为");
      } catch (e172c) {
      }
      return;
    }
    // 修173（用户口径）：出牌阶段被跳过/本回合确实「打不了」时，弃牌阶段扔攻击牌也不算行为。
    let skippedUse173 = false;
    try { skippedUse173 = get.smartTurnUseSkipped173(player); } catch (e173d) { skippedUse173 = false; }
    if (skippedUse173) {
      try { get.smartBump("discSkipUse173"); } catch (e173b) {
      }
      try {
        if (get.smartLogEvent) get.smartLogEvent("弃牌方向豁免", player, "本回合出牌阶段被跳过（打不了），不计弃牌行为");
      } catch (e173c) {
      }
      return;
    }
    get.smartNoteToss(player, cards);
    // 修158a：主公身上有八卦阵/仁王盾/藤甲时，杀本来就不划算（反贼也会弃杀），
    // 这种弃杀不能当成「不想打主公」的忠向证据；只弃杀时整条弃牌取证跳过。
    let skip158 = false;
    try {
      const names158 = (cards || []).map((c) => c && c.name);
      const shaOnly158 = names158.some((n) => n === "sha" || n === "huosha" || n === "leisha" || n === "bingsha") && !names158.some((n) => n === "juedou" || n === "huogong" || n === "guohe" || n === "shunshou");
      let zhuDef158 = false;
      try {
        const eq158 = game.zhu && game.zhu.getCards ? game.zhu.getCards("e") : [];
        for (const c158 of eq158) {
          if (!c158) continue;
          const cn158 = c158.name || (get.translation && get.translation(c158)) || "";
          if (c158.name === "baguazhen" || c158.name === "renwangdun" || c158.name === "tengjia" || cn158 === "八卦阵" || cn158 === "仁王盾" || cn158 === "藤甲") { zhuDef158 = true; break; }
        }
      } catch (e158) {
        zhuDef158 = false;
      }
      if (shaOnly158 && zhuDef158) {
        skip158 = true;
        try { get.smartBump("discDefSkip158"); } catch (x158) { }
      }
    } catch (e158) {
      skip158 = false;
    }
    // 修152g（用户口径）：弃牌方向并入身份证据——记下弃牌阶段扔掉的进攻牌「本来能打到谁」，
    // 身份引擎按当时已定性的目标方向入账：弃掉能打忠的＝忠，弃掉能打反的＝反。
    try {
      const ddNames152 = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "guohe", "shunshou", "jiedao"];
      const ddSet152 = {};
      for (const c152 of cards || []) {
        const cn152 = c152 && c152.name;
        if (cn152 && ddNames152.indexOf(cn152) >= 0) ddSet152[cn152] = 1;
      }
      // 修159a：本局已经对主公出过牌（杀/顺/拆/乐/决斗等，桃与 AOE 除外）的人，
      // 弃牌阶段再扔一张够得着的攻击牌不算「不想打主公」——反贼打完主公弃掉多余杀是正常溢出。
      let hitMain159 = false;
      try {
        for (const r159 of (typeof _status !== "undefined" && _status.globalHistory) || []) {
          for (const e159 of (r159 && r159.useCard) || []) {
            if (!e159 || e159.player !== player || !e159.card) continue;
            const cn159 = e159.card.name;
            if (!cn159 || cn159 === "tao") continue;
            if (cn159 === "nanman" || cn159 === "wanjian" || cn159 === "luanwu" || cn159 === "luanji" || cn159 === "wugu" || cn159 === "taoyuan") continue;
            for (const tg159 of e159.targets || []) {
              if (tg159 === game.zhu) { hitMain159 = true; break; }
            }
            if (hitMain159) break;
          }
          if (hitMain159) break;
        }
      } catch (e159) {
        hitMain159 = false;
      }
      if (Object.keys(ddSet152).length && game.players && !skip158 && !hitMain159) {
        const reach152 = [];
        let jdReach212 = 0;
        for (const q152 of game.players) {
          if (!q152 || q152 === player) continue;
          if (typeof q152.isAlive === "function" && !q152.isAlive()) continue;
          let ok152 = false;
          try {
            if (ddSet152.sha || ddSet152.huosha || ddSet152.leisha || ddSet152.bingsha) {
              if (typeof player.inRange === "function" && player.inRange(q152)) ok152 = true;
            }
            if (!ok152 && ddSet152.juedou) ok152 = true;
            if (!ok152 && ddSet152.huogong && typeof q152.countCards === "function" && q152.countCards("h") > 0) ok152 = true;
            if (!ok152 && (ddSet152.guohe || ddSet152.shunshou)) {
              if (typeof player.distanceTo === "function" && player.distanceTo(q152) <= 1 && typeof q152.countCards === "function" && q152.countCards("he") > 0) ok152 = true;
            }
            // 修213（用户口径修正）：弃掉的借刀杀人根本没机会指定被杀目标 C（牌没用出去，没有 C），
            // 所以只按「被借刀人 B」算——B 有武器、合法可被借刀，就是这张弃牌唯一确定的落点（想抢 B 的武器/借 B 的刀）。
            if (!ok152 && ddSet152.jiedao) {
              if (lib && lib.card && lib.card.jiedao && typeof lib.card.jiedao.filterTarget === "function" && lib.card.jiedao.filterTarget({ name: "jiedao", isCard: true }, player, q152)) {
                ok152 = true;
                jdReach212 = 1;
              }
            }
          } catch (x152) {
          }
          if (ok152) {
            try { reach152.push(get.smartIdKey(q152)); } catch (x152) {
            }
          }
        }
        if (reach152.length) {
          const arr152 = player.storage.smartDiscDir || (player.storage.smartDiscDir = []);
          // 4.0.9：同时钉死事发时的轮记录下标 ri（弃牌当下所在回合），排序时不再靠 h-1 猜下标。
          const ri152d = Math.max(0, (typeof get.smartLedgerRi217 === "function") ? get.smartLedgerRi217() : ((_status && _status.globalHistory ? _status.globalHistory.length : 1) - 1));
          arr152.push({ h: (_status && _status.globalHistory ? _status.globalHistory.length : 0), ri: ri152d, r: (game && game.roundNumber) || 0, reach: reach152, names: Object.keys(ddSet152) });
          if (arr152.length > 30) arr152.shift();
          // 修217阶段5.2：弃牌取证（弃掉能打的牌，其可及目标 reach）双写入账。
          try {
            const dd217 = arr152[arr152.length - 1];
            if (dd217) {
              get.smartLedgerEntry({
                round: dd217.r || (game && game.roundNumber) || 0,
                actor: get.smartIdKey(player), kind: "discard",
                snap: { h: dd217.h, r: dd217.r, reach: dd217.reach || [], names: dd217.names || [] },
              });
            }
          } catch (x217dd) { }
          try { get.smartBump("discDir152"); } catch (x152) {
          }
          if (jdReach212) { try { get.smartBump("discJiedao212"); } catch (x212j) { } }
        }
      } else if (hitMain159 && Object.keys(ddSet152).length) {
        try { get.smartBump("discHitMainSkip159"); } catch (x159) {
        }
      }
    } catch (x152) {
    }
    // 3.0.55：弃桃快照已移到 smartNoteDiscard 开头（修192），提前返回的路径也能记到。
    // 3.0.56（口径③·反向判别）：主公就在攻击范围内，却把杀/决斗/火攻/拆顺扔进弃牌堆，
    // 这在桌上等于公开表态「我不想打主公」，反贼当场就能据此认出他是忠。
    // 只记「整局一次都没打过主公」的人，避免真反贼打完主公再弃张多余火攻被洗白。
    try {
      if (!skip158 && game.zhu && game.zhu !== player && typeof game.zhu.isAlive === "function" && game.zhu.isAlive()) {
        let skipUse = false;
        try {
          skipUse = !!get.smartTurnUseSkipped173(player);
          if (!skipUse) skipUse = !!(player.skipList && player.skipList.indexOf("phaseUse") >= 0);
        } catch (e) {
          skipUse = false;
        }
        if (!skipUse) {
          let hitMain = false;
          try {
            for (const r of (typeof _status !== "undefined" && _status.globalHistory) || []) {
              for (const e of (r && r.useCard) || []) {
                if (!e || e.player !== player || !e.card) continue;
                if (e.card.name === "tao") continue;
                for (const tg of e.targets || []) if (tg === game.zhu) hitMain = true;
              }
            }
          } catch (e) {
            hitMain = false;
          }
          if (!hitMain) {
            const inR = () => {
              try {
                return typeof player.inRange === "function" ? !!player.inRange(game.zhu) : true;
              } catch (e) {
                return false;
              }
            };
            const atkMain = [];
            for (const c of cards) {
              const nm = c && c.name;
              if (!nm) continue;
              if (nm === "sha" || nm === "huosha" || nm === "leisha" || nm === "bingsha") {
                if (inR()) atkMain.push(nm);
              } else if (nm === "juedou") {
                atkMain.push(nm);
              } else if (nm === "huogong") {
                let ok55 = true;
                try {
                  ok55 = game.zhu.countCards("h") > 0;
                } catch (e) {
                  ok55 = true;
                }
                if (ok55) atkMain.push(nm);
              } else if (nm === "guohe") {
                let ok55 = true;
                try {
                  ok55 = game.zhu.countCards() > 0;
                } catch (e) {
                  ok55 = true;
                }
                if (ok55) atkMain.push(nm);
              } else if (nm === "shunshou") {
                let d55 = 99;
                try {
                  d55 = player.distanceTo(game.zhu);
                } catch (e) {
                  d55 = 99;
                }
                let ok55s = true;
                try {
                  ok55s = game.zhu.countCards() > 0;
                } catch (e) {
                  ok55s = true;
                }
                if (d55 <= 1 && ok55s) atkMain.push(nm);
              } else if (nm === "jiedao") {
                // 修213：弃掉的借刀没有指定被杀目标，只按被借刀人算——主公自己就是合法被借刀人（有武器、能借刀）时算「够得着主」。
                let jdHit212 = false;
                try {
                  if (lib && lib.card && lib.card.jiedao && typeof lib.card.jiedao.filterTarget === "function") {
                    jdHit212 = !!lib.card.jiedao.filterTarget({ name: "jiedao", isCard: true }, player, game.zhu);
                  }
                } catch (x212jd) { jdHit212 = false; }
                if (jdHit212) atkMain.push(nm);
              }
            }
            if (atkMain.length) {
              const tm = player.storage.smartTossMain || (player.storage.smartTossMain = { hits: 0, round: 0, cards: [] });
              tm.hits = (tm.hits || 0) + 1;
              tm.round = (game && game.roundNumber) || 0;
              tm.cards = atkMain.slice(0, 5);
              if (get.smartLogEvent) get.smartLogEvent("弃牌取证", player, "主公够得着却弃攻击牌（" + atkMain.map((n) => get.translation(n) || n).join("、") + "），记忠向证据");
            }
          }
        }
      }
    } catch (e) {
    }
    if (player.identity !== "nei") return;
    if (!cards || !cards.length) return;
    if (cards.length >= 4) return;
    const st = player.storage.smartTraitor || (player.storage.smartTraitor = { score: 0, extra: 0, version: "" });
    if (typeof st.extra !== "number") st.extra = 0;
    let add = 0;
    const names = cards.map((c) => c && c.name || "").filter(Boolean);
    const shaNum = names.filter((n) => n === "sha").length;
    let usedSha = 0;
    try {
      const stat = player.getStat ? player.getStat().card : null;
      // 修41：火杀/雷杀/冰杀都算“本回合出过杀”，原来只查 stat.sha，出了火杀却被记成“一张杀没出”。
      if (stat) usedSha = (stat.sha || 0) + (stat.huosha || 0) + (stat.leisha || 0) + (stat.bingsha || 0);
    } catch (e) {
    }
    if (shaNum >= 2 && usedSha === 0 && get.smartHasReachableFoe(player)) add += 1.5;
    // 修41：残血弃桃、牌少弃无懈都是“出牌阶段/弃牌阶段的选择失误”，属于 AI 自己没打好，
    // 不是内奸身份的证据。原来记进 extra 会污染 smartTraitorScore，只保留自检日志。
    if (names.indexOf("tao") >= 0 && player.hp < player.maxHp) {
      try {
        if (get.smartLogEvent) get.smartLogEvent("弃牌自检", player, "残血弃桃（" + player.hp + "/" + player.maxHp + "），应先吃桃，不计嫌疑");
      } catch (e) {
      }
    }
    if (names.indexOf("wuxie") >= 0 && names.length <= 2) {
      try {
        if (get.smartLogEvent) get.smartLogEvent("弃牌自检", player, "牌少还弃无懈，应先留着防锦囊，不计嫌疑");
      } catch (e) {
      }
    }
    if (add > 0 && st.extra < 8) {
      st.extra = Math.min(8, st.extra + add);
      if (get.smartLogEvent) get.smartLogEvent("弃牌", player, names.map((n) => get.translation(n) || n).join("、") + "（+" + add + "）");
    }
  }
  /**
   * 集智自检：用锦囊就能摸牌的武将（黄月英【集智】），在弃牌阶段把进攻锦囊扔掉。
   * 出现这条说明 AI 还是低估了"锦囊＝白送一张牌"，方便在日志里直接抓现行。
   */
  smartNoteTrickDiscard(player, cards) {
    if (lib.smartAI === false || !player || !cards || !cards.length) return;
    if (typeof _status === "undefined" || !game) return;
    if (typeof player.hasSkill !== "function" || !player.hasSkill("jizhi")) return;
    const names = cards.map((c) => c && c.name || "").filter(Boolean);
    const watch = ["juedou", "huogong", "jiedao", "qizha", "jinglei"];
    if (!names.some((n) => watch.indexOf(n) >= 0)) return;
    const d = _status.smartDebug || (_status.smartDebug = { items: [], events: [] });
    if (!d.trickDisc) d.trickDisc = [];
    if (d.trickDisc.length >= 40) return;
    d.trickDisc.push({
      round: game.roundNumber || 0,
      who: get.translation(player) || player.name,
      id: player.identity || "-",
      cards: names.map((n) => get.translation(n) || n).join("、")
    });
  }
  /**
   * 仁德自检/规划：刘备【仁德】一轮只回一次血（送 ≥2 张才回 1 点），
   * 所以默认只送 2 张换 1 血；血满了或本轮已经回过血，就只送 1 张，剩下的留着自己保命。
   */
  /**
   * 2026-12-03：【激将】配合。刘备当主公时，仁德给蜀将的【杀】不是沉没成本——
   * 送出去凑够 2 张回血之后，还能用激将把这张杀借回来打出去，
   * 等于"回血"和"出杀"一次拿到。所以只要场上有能帮忙的蜀将（态度不为负），
   * 手里的杀就更该往仁德里放，而不是留着占手牌。
   * 返回最适合接杀的蜀将；没有激将 / 没有蜀将 / 蜀将都是敌人时返回 null。
   */
  smartJijiangAlly(player) {
    if (lib.smartAI === false || !player || !game) return null;
    try {
      if (typeof player.hasZhuSkill !== "function" || !player.hasZhuSkill("jijiang")) return null;
    } catch (e) {
      return null;
    }
    let best = null;
    for (const p of game.players || []) {
      if (!p || p === player) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      if (p.group !== "shu") continue;
      let a = 0;
      try {
        a = get.attitude(player, p);
      } catch (e) {
        a = 0;
      }
      if (a < 0) continue;
      if (!best || p.countCards && best.countCards && p.countCards("h") < best.countCards("h")) best = p;
    }
    return best;
  }
  smartRendeState(player) {
    const round = game ? game.roundNumber : -1;
    if (!player || !player.storage) return { round, healed: false, gave: 0 };
    const st = player.storage.smartRende;
    if (!st || st.round !== round) return { round, healed: false, gave: 0 };
    return st;
  }
  smartRendeBaseWant(player, st) {
    if (st && st.healed) return 0;
    if (player.hp >= player.maxHp) return 1;
    return 2;
  }
  /**
   * 局势评估：常规预算只有 1~2 张，但队友快死被集火、或者多给几张就能让友军这一手收掉敌人时，
   * 多送几张是划算的（仁德回血一轮只生效一次，但牌本身能救命、能转化成击杀）。
   * 返回 extra = 允许超出的张数，reason = 记进日志的理由。
   */
  smartRendeSituation(player, target) {
    const res = { extra: 0, reason: "", kind: "" };
    if (!player || !target || !game) return res;
    let enemies = [];
    try {
      enemies = game.filterPlayer((p) => p.isAlive() && p !== player && get.attitude(player, p) < 0);
    } catch (e) {
      enemies = [];
    }
    if (!enemies.length) return res;
    const nh = target.countCards("h");
    const shaN = get.smartCountEstimate(target, "sha");
    const jiuN = get.smartCountEstimate(target, "jiu");
    const duelN = get.smartCountEstimate(target, "juedou");
    const fireN = get.smartCountEstimate(target, "huogong");
    const rangedAtk = duelN >= 1 || fireN >= 1;
    let adj = 0, hitMe = 0, weak = null;
    for (const e of enemies) {
      let d = 99;
      try {
        d = get.distance(e, target);
      } catch (err) {
        d = 99;
      }
      if (d <= 1) adj++;
      let eHit = false;
      try {
        eHit = typeof e.inRange === "function" ? e.inRange(target) : true;
      } catch (err) {
        eHit = true;
      }
      if (eHit) hitMe++;
      let reach = false;
      try {
        reach = typeof target.inRange === "function" ? target.inRange(e) : true;
      } catch (err) {
        reach = true;
      }
      if ((reach || rangedAtk) && e.hp <= 3 && (!weak || e.hp < weak.hp)) weak = e;
    }
    const overLimit = Math.max(0, nh - Math.max(1, target.hp));
    if (target.hp <= 1) {
      res.extra = overLimit >= 2 ? 1 : 2;
      res.reason = overLimit >= 2 ? "队友濒死，只补一张救命牌" : "队友濒死，送桃闪保命";
      res.kind = "danger";
      return res;
    }
    if (target.hp <= 2 && (adj >= 1 || hitMe >= 2)) {
      res.extra = overLimit >= 2 ? 1 : 2;
      res.reason = overLimit >= 2 ? "队友残血，手牌已满，只补一张" : "队友残血被贴脸，送桃闪救";
      res.kind = "danger";
      return res;
    }
    if (nh <= 1 && hitMe >= 2) {
      res.extra = 1;
      res.reason = "队友空手被围攻";
      res.kind = "danger";
    }
    if (weak) {
      let burst = false;
      try {
        burst = ["paoxiao", "wusheng", "longdan", "jizhi", "qixi", "qicai"].some((sk) => target.hasSkill(sk));
      } catch (e) {
        burst = false;
      }
      let extra = 0, reason = "";
      if (weak.hp <= 1 && (shaN >= 1 || duelN >= 1 || fireN >= 1 || burst && shaN + jiuN + duelN + fireN >= 1)) {
        extra = 2;
        reason = "队友能一刀收掉残血敌人";
      } else if (weak.hp <= 2 && (shaN + jiuN >= 2 || shaN >= 1 && burst || duelN >= 1 || fireN >= 1 && burst)) {
        extra = 2;
        reason = "队友凑够伤害能收人";
      } else if (burst && nh <= 2 && weak.hp <= 3) {
        extra = 1;
        reason = "队友爆发技能缺牌";
      }
      if (extra > res.extra) {
        res.extra = extra;
        res.reason = reason;
        res.kind = "kill";
      }
    }
    return res;
  }
  /**
   * 本轮仁德计划：选一个最值得给的友军，算出本轮总预算（常规 1~2 张，局势需要时放宽到 3~4 张），
   * 后面选牌、选目标、判是否继续都用这一份计划。
   */
  smartRendePlan(player) {
    const round = game ? game.roundNumber : -1;
    if (!player || !player.storage) return { round, want: 0, pick: null, reason: "" };
    const cached = player.storage.smartRendePlan;
    if (cached && cached.round === round) return cached;
    const plan = { round, want: 0, pick: null, reason: "" };
    try {
      if (lib.smartAI !== false && player.countCards("h") > 1) {
        let best = null, bestSc = 0;
        for (const t of game.filterPlayer((p) => p.isAlive() && p !== player)) {
          const sc = get.smartRendeTarget(player, t, []);
          if (sc > bestSc) {
            bestSc = sc;
            best = t;
          }
        }
        plan.pick = best;
        const st = get.smartRendeState(player);
        plan.base = get.smartRendeBaseWant(player, st);
        plan.want = plan.base;
        const sit = get.smartRendeSituation(player, best);
        if (sit.extra > 0) {
          plan.kind = sit.kind;
          plan.extra = sit.extra;
          // 修97b：一次仁德最多 2 张，kill 档也不再放宽到 4。
          // 3.0.36 的 kill 档（"队友凑够伤害能收人"）判得很松，刘备 第2轮给邓艾 3 张、
          // 同一轮再补 1 张，等于把半个手牌一次倒给忠臣，回到"仁德一次给太多"的老毛病。
          const cap = 2;
          plan.want = Math.min(cap, plan.base + sit.extra);
          plan.reason = sit.reason;
        }
      }
    } catch (e) {
    }
    player.storage.smartRendePlan = plan;
    return plan;
  }
  smartRendeWant(player) {
    if (lib.smartAI === false || !player || typeof player.countCards !== "function") return 0;
    if (player.countCards("h") <= 1) return 0;
    const st = get.smartRendeState(player);
    const gave = st.gave || 0;
    let plan = null;
    try {
      plan = get.smartRendePlan(player);
    } catch (e) {
      plan = null;
    }
    const baseNow = plan && typeof plan.base === "number" ? plan.base : get.smartRendeBaseWant(player, st);
    const budget = plan && plan.want > 0 ? plan.want : baseNow;
    // 修97b：溢出送牌（手里超过体力上限、反正要弃的牌）同样一次最多 2 张，kill 档不再放宽到 4 张。
    const befCap = 2;
    let overflowWant = 0;
    try {
      const limit = player.hp + (st && !st.healed ? 1 : 0);
      const overflow = player.countCards("h") - limit;
      if (overflow > 0) overflowWant = Math.min(befCap, overflow);
    } catch (e) {
    }
    if (overflowWant > 0) {
      try {
        get.smartBump("rendeOverflow");
      } catch (e) {
      }
    }
    let want;
    if (st && st.healed && !(plan && plan.reason)) {
      want = overflowWant;
    } else {
      const consumed = Math.min(gave, Math.max(0, baseNow));
      want = plan && plan.reason ? budget - (baseNow > 0 ? Math.min(gave, baseNow) : 0) : budget - consumed;
      if (!plan || !plan.reason) want = Math.min(Math.max(want, 0), 2);
      if (want < overflowWant) want = overflowWant;
    }
    // 修25：残血这一轮还没回血时，第一次仁德必须凑够 2 张才动手——
    // 只送 1 张不回血，等于白扔一张牌。
    // 1 血时允许把手牌送空换 1 点体力（2 血比 1 血多一条命）；2 血以上则要留 1 张防身，手里至少 3 张才发。
    const needHealNow = player.hp < player.maxHp && !(st && st.healed);
    const handNow = player.countCards("h");
    if (needHealNow && gave === 0) {
      let givable = 0;
      try {
        for (const c of player.getCards("h")) {
          if (player.hp <= 1 && c.name === "tao") continue;
          givable++;
        }
      } catch (e) {
        givable = handNow;
      }
      const needHand = player.hp <= 1 ? 2 : 3;
      if (handNow < needHand || givable < 2) return 0;
      if (want < 2) want = 2;
    }
    if (want <= 0) return 0;
    const keepOne = !(needHealNow && gave === 0 && player.hp <= 1);
    want = Math.min(want, handNow - (keepOne ? 1 : 0));
    // 修97b：单次 ≤2 张，一回合累计 ≤3 张。原来单次可到 4 张，刘备一回合 3+1 把邓艾喂满。
    want = Math.min(want, 2, Math.max(0, 3 - (st && st.gave ? st.gave : 0)));
    return Math.max(0, want);
  }
  /**
   * 送哪张牌：桃优先（友军可以自己吃，比自己啃掉划算）、其次是多余的杀/装备；
   * 南蛮、万箭、乱武会把友军一起打，拆分不出去；闪电/乐/兵自己留着更有用。
   */
  smartRendeCheck(card) {
    if (lib.smartAI === false || !card || !game) return null;
    const owner = get.owner(card);
    if (!owner) return null;
    let want = 2;
    try {
      want = get.smartRendeWant(owner);
    } catch (e) {
      want = 1;
    }
    if (typeof ui !== "undefined" && ui.selected && ui.selected.cards && ui.selected.cards.length >= want) return -1;
    const name = card.name;
    if (name === "tao" && owner.hp <= 1) return -1;
    let sc;
    if (name === "tao") sc = 14;
    else if (name === "wanjian" || name === "nanman" || name === "luanwu") sc = -1;
    else if (name === "shandian" || name === "lebu" || name === "bingliang") sc = -1;
    else if (name === "sha") {
      sc = owner.countCards("h", { name: "sha" }) >= 3 ? 7 : 4;
      try {
        if (get.smartJijiangAlly(owner)) sc = Math.max(sc, 9);
      } catch (e) {
      }
    } else if (name === "jiu") sc = 3;
    else if (name === "shan") sc = 3;
    else if (name === "wuxie") sc = 2;
    else if (get.type(card) === "equip") sc = 6;
    else if (get.type(card) === "trick") sc = 6;
    else sc = 3;
    let value = 5;
    try {
      value = get.value(card, owner);
    } catch (e) {
    }
    sc -= Math.max(0, value - 5) * 1.2;
    let plan = null;
    try {
      plan = get.smartRendePlan(owner);
    } catch (e) {
      plan = null;
    }
    if (plan && plan.kind === "danger") {
      let fitTarget = null;
      try {
        fitTarget = plan.pick;
      } catch (e) {
        fitTarget = null;
      }
      if (name === "tao") sc = 16;
      else if (name === "shan") sc = 8;
      else if (name === "jiu") sc = 6;
      else if (name === "sha") sc = fitTarget && fitTarget.countCards && fitTarget.countCards("h") < Math.max(1, fitTarget.hp) ? 5 : 2;
      else if (get.type(card) === "equip") sc = 4;
      else sc = -1;
      if (fitTarget && typeof fitTarget.countCards === "function") {
        let over = 0;
        try {
          over = fitTarget.countCards("h") - Math.max(1, fitTarget.hp);
        } catch (e) {
          over = 0;
        }
        if (over >= 2 && name !== "tao" && name !== "shan") sc = -1;
      }
    }
    try {
      const st = get.smartRendeState(owner);
      const selected = typeof ui !== "undefined" && ui.selected && ui.selected.cards ? ui.selected.cards.length : 0;
      const gave = st && st.gave || 0;
      const needHeal = owner.hp < owner.maxHp && !(st && st.healed);
      // 修25：只要这轮还没回血，第二张牌的价值再高也要凑上（回 1 血的收益大于一张中等牌）
      if (needHeal && gave + selected < 2 && sc < 2) sc = 2;
    } catch (e) {
    }
    return sc;
  }
  /**
   * 喂给谁：只喂友军（态度 > 0），手牌越少越缺牌、血越少越危险；
   * 再看手里这几张牌和对方技能搭不搭（红/黑牌、杀、锦囊、装备）。
   */
  smartRendeTarget(player, target) {
    if (lib.smartAI === false || !player || !target || !game) return null;
    if (target === player) return 0;
    if (typeof target.isAlive === "function" && !target.isAlive()) return 0;
    if (typeof target.hasSkillTag === "function" && target.hasSkillTag("nogain")) return 0;
    if (typeof target.hasJudge === "function" && target.hasJudge("lebu")) return 0;
    // 修107：主忠不把牌喂给已经露头的内奸。
    // 病根（刘备局）：甘宁(内) 反清后已经被认定（认定记录第10轮「反贼已清，直接认定 甘宁」，
    // 嫌疑 4.2），主公还在第6、10轮连着【仁德】给他送 2 张 + 1 张，等于自己养着那个要单挑我的人。
    let side107 = "";
    try {
      side107 = get.smartSideOf(player) || "";
    } catch (e) {
      side107 = "";
    }
    if (side107 === "M" && target !== game.zhu) {
      let sus107 = 0, lock107 = false;
      try {
        sus107 = get.smartTraitorScoreExcluding(target, player) || 0;
      } catch (e) {
        sus107 = 0;
      }
      try {
        lock107 = get.smartNeiSuspect(player) === target;
      } catch (e) {
        lock107 = false;
      }
      // 修149：取消拦截，仁德送不送只按态度/收益分走。
      if (lib.smartHardGateOff148 === false && (lock107 || sus107 >= 3.5)) {
        get.smartBump("rendeNeiHold");
        return 0;
      }
    }
    const att = get.attitude(player, target);
    if (att <= 0) {
      if (att < -0.5) return 0;
      // 修23：同势力也可能是对面的人（刘备给蜀国反贼送牌 7 次）。行为已判成敌方的一律不送。
      let side0 = "?";
      try {
        side0 = get.smartEvidenceSide ? get.smartEvidenceSide(target) : "?";
      } catch (e) {
        side0 = "?";
      }
      if (side0 === "F") return 0;
      if (!player.group || !target.group || player.group !== target.group) return 0;
      let ev0 = 0;
      try {
        ev0 = get.smartStance(target);
      } catch (e) {
        ev0 = 0;
      }
      if (ev0 < -0.2) return 0;
      let sc0 = 1.2 + (3 - Math.min(3, target.countCards("h"))) * 1.2 + (target.maxHp - target.hp) * 0.8;
      if (Array.isArray(arguments[2])) sc0 += get.smartRendeSkillFit(player, target, arguments[2]);
      else sc0 += get.smartRendeSkillFit(player, target);
      return Math.max(0.6, sc0);
    }
    let sc = att * 0.35 + (3 - Math.min(3, target.countCards("h"))) * 2 + (target.maxHp - target.hp) * 1.4;
    if (Array.isArray(arguments[2])) sc += get.smartRendeSkillFit(player, target, arguments[2]);
    else sc += get.smartRendeSkillFit(player, target);
    return Math.max(1, sc);
  }
  smartRendeSkillFit(player, target, cardList) {
    let bonus = 0;
    let cards = Array.isArray(cardList) ? cardList.slice() : [];
    if (!Array.isArray(cardList)) {
      try {
        cards = (ui.selected.cards || []).slice();
      } catch (e) {
        cards = [];
      }
    }
    if (!cards.length || !target) return bonus;
    let jjAlly = null;
    try {
      jjAlly = get.smartJijiangAlly(player);
    } catch (e) {
      jjAlly = null;
    }
    if (jjAlly && target.group === "shu") {
      bonus += 1.5;
      for (const c of cards) {
        if (!c) continue;
        let cname = c.name;
        try {
          if (typeof get.name === "function") cname = get.name(c) || cname;
        } catch (e) {
        }
        if (cname === "sha") bonus += 2.2;
      }
    }
    if (typeof target.hasSkill !== "function") return bonus;
    const redNeed = ["wusheng", "jijiu", "guose"];
    const blackNeed = ["qingguo", "qixi", "kanpo", "quanji"];
    let redW = 0, blackW = 0, shaW = 0, trickW = 0, equipW = 0;
    for (const sk of redNeed) if (target.hasSkill(sk)) {
      redW = 1.2;
      break;
    }
    for (const sk of blackNeed) if (target.hasSkill(sk)) {
      blackW = 1.2;
      break;
    }
    if (target.hasSkill("paoxiao") || target.hasSkill("wushuang")) shaW = 1.6;
    if (target.hasSkill("jizhi")) trickW = 1.6;
    if (target.hasSkill("xiaoji") || target.hasSkill("xuanfeng")) equipW = 1.5;
    for (const c of cards) {
      if (!c) continue;
      const red = c.suit === "heart" || c.suit === "diamond";
      if (red && redW) bonus += redW;
      if (!red && blackW) bonus += blackW;
      if (c.name === "sha" && shaW) bonus += shaW;
      if (c.name === "tao" && target.hp < target.maxHp) bonus += 1.5;
      let type = null;
      try {
        type = get.type(c);
      } catch (e) {
      }
      if (type === "trick" && trickW) bonus += trickW;
      if (type === "equip" && equipW) bonus += equipW;
    }
    if (target.countCards("h") <= 1) bonus += 1.5;
    return bonus;
  }
  /**
   * 仁德自检：把每次仁德（给谁、给几张、给了什么、这轮有没有回血）记下来，
   * 一轮送超过 2 张、或者把南蛮/万箭送出去，都会在这里暴露。
   */
  smartNoteRende(player, target, cards, healed) {
    if (lib.smartAI === false || !player || !game) return;
    if (typeof _status === "undefined") return;
    const round = game.roundNumber || 0;
    // 修97b：仁德把牌送出去 = 全场看得见的帮主。分两档：
    //   送进主公/主忠证据者手里 → 每张 2.0 好感，并计入 _smartHelpMain（反贼视角满 2 张进死敌档）；
    //   送给身份不明的人 → 每张 0.5，只算"主忠味"，不会把人直接推成死敌（防反贼之间送牌被误判）。
    // 送给已确认反贼的不记（那是帮反，由 helpF 单独算）。只看行为、不看底牌。
    try {
      const n = cards ? cards.length : 0;
      const side = target && typeof get.smartEvidenceSide === "function" ? get.smartEvidenceSide(target) : "?";
      if (n > 0 && target && side !== "F") {
        const strong = target === game.zhu || side === "M";
        const kk = player.playerid || player.name;
        (game._smartMarks = game._smartMarks || []).push({ key: kk, kind: "pro", w: (strong ? 2.0 : 0.5) * n });
        if (strong) (game._smartHelpMain = game._smartHelpMain || []).push({ key: kk, n, round });
        // 修217阶段4：主动送牌给主忠/未定者（仁德等）同步入账。强档（送主公/主忠）另记 strong=1。
        try {
          get.smartLedgerEntry({
            round: round || 0,
            actor: get.smartIdKey(player),
            target: get.smartIdKey(target),
            kind: "helpGive",
            num: n,
            w: (strong ? 2.0 : 0.5) * n,
            snap: { strong: strong ? 1 : 0 },
          });
        } catch (x217m6) { }
      }
    } catch (e) {
    }
    if (player.storage) {
      const st = player.storage.smartRende;
      if (st && st.round === round) {
        st.gave = (st.gave || 0) + (cards ? cards.length : 0);
        if (healed) st.healed = true;
      } else {
        player.storage.smartRende = { round, healed: !!healed, gave: cards ? cards.length : 0 };
      }
    }
    let why = "";
    try {
      const plan = player.storage && player.storage.smartRendePlan;
      if (plan && plan.round === round && plan.reason && (cards || []).length > 2) why = plan.reason;
    } catch (e) {
      why = "";
    }
    const d = _status.smartDebug || (_status.smartDebug = { items: [], events: [] });
    if (!d.rende) d.rende = [];
    if (d.rende.length >= 40) return;
    d.rende.push({
      round,
      who: get.translation(player) || player.name,
      to: target ? get.translation(target) || target.name : "-",
      n: cards ? cards.length : 0,
      need: player.hp < player.maxHp && !healed,
      hp: player.hp,
      maxHp: player.maxHp,
      cards: (cards || []).map((c) => (get.translation(c && c.name) || c && c.name || "?") + (c && c.suit ? "[" + c.suit + "]" : "")).join("、"),
      healed: !!healed,
      why
    });
  }
  /** 修19：本阶段从出牌阶段开始以来，player 实际使用的牌数（按 globalHistory 增量算，避开 stat 不重置的问题）。 */
  smartCountMyUseCard(player) {
    let n = 0;
    try {
      const h = _status.globalHistory || [];
      const cur = h[h.length - 1] || {};
      for (const e of cur.useCard || []) {
        if (e && e.player === player) n++;
      }
    } catch (e) {
    }
    return n;
  }
  /** 修19：出牌阶段开始时打点。 */
  smartMarkPhaseUse(player) {
    if (lib.smartAI === false || !player || !player.storage) return;
    player.storage._smartPhaseMark = get.smartCountMyUseCard(player);
    player.storage._smartPhaseSha = 0;
  }
  /** 修19：本阶段用的【杀】数。 */
  smartPhaseShaUsed(player) {
    // 修20：globalHistory 的最后一条在本引擎里拿不到本阶段数据（和 hist 恒 0 同一个坑），改读阶段统计
    try {
      const stat = player.getStat && player.getStat().card;
      return stat && stat.sha || 0;
    } catch (e) {
      return 0;
    }
  }
  /**
   * 出牌阶段空过：衡量"有牌不出"。
   * ①全空过：一张牌没出，手里还攥着 ≥2 张进攻牌且有可打目标；
   * ②有杀不出：手里有杀、场上够得着且净收益为正的目标，本阶段一张杀没出。
   * 挂到 phaseUseAfter；标记在 phaseUse 开始时打（smartMarkPhaseUse）。
   */
  smartNoteIdle(player, event) {
    if (lib.smartAI === false || !player || !player.storage || !game || !game.zhu) return;
    if (!event || event.skipped) return;
    // 修56：删掉 `player.identity === "nei"` 这层身份判断。原来只有真内奸"空过"才 +1.5 嫌疑，
    // 等于拿底牌当证据；而"手里有几张进攻牌"本来就是别人看不见的信息，同一个动作忠臣做了只留一行日志。
    // 现在全场同口径：只记录公开可见的"出牌阶段一张没出 + 场上有人可打"，不记分，只留痕。
    const st = player.storage.smartTraitor || (player.storage.smartTraitor = { score: 0, extra: 0, version: "" });
    if (typeof st.extra !== "number") st.extra = 0;
    let used = 0, statUsed = 0, atkUsed = 0;
    if (typeof player.getStat === "function") {
      const stat = player.getStat().card;
      if (stat) {
        for (const key in stat) statUsed += Math.max(0, stat[key] || 0);
        // 修40：本阶段已经出过进攻/控制类牌（顺拆、兵乐、决斗、火攻）的，属于正常控场，不算摆烂
        for (const k of ["sha", "juedou", "huogong", "shunshou", "guohe", "lebu", "bingliang"]) atkUsed += Math.max(0, stat[k] || 0);
      }
      const skillStat = player.getStat().skill;
      if (skillStat) for (const key in skillStat) statUsed += Math.max(0, skillStat[key] || 0);
    }
    used = statUsed;
    // 修96：本阶段出过进攻/控制牌（含杀）就不是空过，直接返回。
    // rpc0131 第9轮孙策实际对袁绍用了杀，却因下面的摆烂分支误记"空过"。
    if (atkUsed > 0) return;
    // ②有杀不出：只在"本阶段真的一张杀没出、也没用别的进攻牌"时判
    if (used > 0 && atkUsed === 0) {
      if (!get.smartPhaseShaUsed(player) && player.countCards && player.countCards("h", "sha") > 0 && get.smartPublicKnownSha(player) > 0) {
        let canSha = false;
        try {
          canSha = game.hasPlayer((cur) => {
            if (!cur || cur === player || (cur.isAlive && !cur.isAlive())) return false;
            if (typeof player.canUse === "function" && !player.canUse("sha", cur)) return false;
            let eff = 0;
            _status.smartLogQuiet = true;
            try {
              eff = get.effect(cur, { name: "sha", isCard: true }, player, player);
            } catch (e) {
              eff = 0;
            }
            _status.smartLogQuiet = false;
            return eff > 0;
          });
        } catch (e) {
          canSha = false;
        }
        if (canSha) {
          try {
            const stHalf = player.storage.smartIdleHalf || (player.storage.smartIdleHalf = { turns: [] });
            if (!Array.isArray(stHalf.turns)) stHalf.turns = [];
            const tn = (typeof _status !== "undefined" && _status && typeof _status.turn === "number") ? _status.turn : -1;
            if (tn >= 0) {
              if (stHalf.turns.indexOf(tn) < 0) {
                stHalf.turns.push(tn);
                get.smartBump("idleHalf171");
              }
            } else {
              stHalf.n = (stHalf.n || 0) + 1;
              get.smartBump("idleHalf171");
            }
          } catch (eHalf) {
          }
        }
        if (canSha && get.smartLogEvent) get.smartLogEvent("有杀不出", player, "手里有明牌杀、有净收益为正的目标，本阶段一张杀没出（stat=" + statUsed + "）");
      }
      return;
    }
    const atk = ["sha", "juedou", "huogong", "shunshou", "guohe", "lebu", "bingliang"];
    const hand = player.getCards("h") || [];
    let atkNum = 0;
    for (const c of hand) {
      if (atk.indexOf(c.name) < 0) continue;
      // 只数"真能用出去"的：有合法目标才算，避免打不到人时误判摆烂
      let ok = false;
      try {
        // 修20：不只看"能不能打"，要看"打了有没有正收益"，否则打忠臣/内奸被守卫判 -6 也算摆烂
        ok = game.hasPlayer((cur) => {
          if (!cur || cur === player || (cur.isAlive && !cur.isAlive())) return false;
          if (typeof player.canUse === "function" && !player.canUse(c, cur)) return false;
          let e = 0;
          try {
            e = get.effect(cur, c, player, player);
          } catch (err) {
            e = 0;
          }
          return e > 0.5;
        });
      } catch (e) {
        ok = false;
      }
      if (ok) atkNum++;
    }
    if (atkNum < 2) return;
    if (!get.smartHasReachableFoe(player)) return;
    let detail = "";
    try {
      const bits = [];
      for (const c of hand.slice(0, 6)) {
        let best = -99, bestP = null;
        _status.smartLogQuiet = true;
        try {
          for (const p2 of game.players) {
            if (!p2 || p2 === player || (p2.isAlive && !p2.isAlive())) continue;
            if (typeof player.canUse === "function" && !player.canUse(c, p2)) continue;
            const e2 = get.effect(p2, c, player, player);
            if (typeof e2 === "number" && e2 > best) {
              best = e2;
              bestP = p2;
            }
          }
        } catch (e2) {
        }
        _status.smartLogQuiet = false;
        // 修91：把"最强的那个目标是谁、当时对他什么态度"一起写出来，
        // 这样"空过却自以为有牌可出"的局能一眼看出是够不到、还是被哪道闸门压成负分。
        let tail = "";
        if (best > -99 && bestP) {
          let a91 = 0;
          try {
            // 修96：读 smart 调整后的态度（底牌不进态度），不读 cache 里的原始值
            a91 = get.attitude(player, bestP);
          } catch (e91) {
            a91 = 0;
          }
          tail = "→" + (get.translation(bestP) || bestP.name) + "(att=" + a91.toFixed(2) + ")";
        }
        bits.push((get.translation(c) || c.name) + ":" + (best > -99 ? best.toFixed(2) : "无目标") + tail);
      }
      if (bits.length) detail = "｜" + bits.join(" ");
    } catch (e2) {
    }
    if (get.smartLogEvent) {
      get.smartLogEvent("空过", player, "出牌阶段一张没出（stat=" + statUsed + "）；自查用：当时能用的进攻牌 " + atkNum + " 张" + detail);
    }
  }
  /**
   * 玩家是否存在"够得着、且不是朋友"的目标，用来区分"打不到"和"不想打"。
   */
  /**
   * 阵营视角的“有没有真敌人可打”：2=有敌方阵营可打，1=只剩内奸可打，0=谁都打不到。
   * 用来在“打不到人”的时候压掉无意义的攻击牌，避免 AI 随便找个目标乱杀。
   */
  smartFoeLevel(player, needRange, card) {
    if (!game || !game.players || !player) return 2;
    const others = [];
    for (const p of game.players.concat(game.dead || [])) {
      if (!p || p === player) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      others.push(p);
    }
    const oldQuiet = _status.smartLogQuiet;
    _status.smartLogQuiet = true;
    try {
      let reachableNei = false;
      for (const p of others) {
        if (!get.smartIsFoe(player, p)) continue;
        if (needRange) {
          let inRange = true;
          try {
            // 修203：按具体牌判断距离，识别天义2等 targetInRange 修正；无 card 时退回角色攻击范围。
            if (card && lib.filter && typeof lib.filter.targetInRange === "function") {
              inRange = lib.filter.targetInRange(card, player, p);
            } else {
              inRange = typeof player.inRange === "function" ? player.inRange(p) : true;
            }
          } catch (e) {
            inRange = true;
          }
          if (!inRange) continue;
        }
        const known = get.smartKnowId(player, p);
        if (known !== "nei") return 2;
        reachableNei = true;
      }
      return reachableNei ? 1 : 0;
    } finally {
      _status.smartLogQuiet = oldQuiet;
    }
  }
  smartHasReachableFoe(player) {
    if (!game || !game.players || !player) return false;
    const oldQuiet = _status.smartLogQuiet;
    _status.smartLogQuiet = true;
    try {
      for (const other of game.players) {
        if (!other || other === player) continue;
        if (typeof other.isAlive === "function" && !other.isAlive()) continue;
        if (!get.smartIsFoe(player, other)) continue;
        let inRange = true;
        try {
          inRange = typeof player.inRange === "function" ? player.inRange(other) : true;
        } catch (e) {
          inRange = true;
        }
        if (inRange) return true;
      }
      return false;
    } finally {
      _status.smartLogQuiet = oldQuiet;
    }
  }
  /**
   * 内奸是不是真的在咬我们这一边：最近两轮里，内奸对我方阵营的人造成过伤害，
   * 或者用攻击牌（杀/决斗/火攻/借刀/奇诈/惊雷/南蛮/万箭）指过我们阵营的人。
   * 「打内奸守卫」只该拦还在装盟友、没动手的内；已经在砍我们的内必须能还手。
   * 用户实测：第 3 轮赵云(反) 手里有杀、孙尚香(内) 连轮砍反贼，却被硬规则按死一张牌没出。
   */
  smartNeiMenace(nei, camp, viewer) {
    if (!nei || !camp || camp === "?" || camp === "N") return false;
    if (typeof _status === "undefined") return false;
    viewer = viewer || nei;
    const isCampPlayer = (t) => {
      if (!t) return false;
      const known = get.smartKnowId(viewer, t);
      if (camp === "M") return known === "zhu" || known === "zhong" || known === "mingzhong";
      return known === "fan";
    };
    const hist = (_status.globalHistory || []).slice(-2);
    const atk = ["sha", "huosha", "leisha", "juedou", "huogong", "jiedao", "qizha", "jinglei", "nanman", "wanjian"];
    for (const round of hist) {
      if (!round) continue;
      if (round.damage) {
        for (const evt of round.damage) {
          if (!evt || evt.source !== nei) continue;
          const tgt = evt.player;
          if (isCampPlayer(tgt) && (evt.num || 1) > 0) return true;
        }
      }
      if (round.useCard) {
        for (const evt of round.useCard) {
          if (!evt || evt.player !== nei) continue;
          const card = evt.card;
          if (!card || atk.indexOf(card.name) < 0) continue;
          for (const t of evt.targets || []) {
            if (t && t !== nei && isCampPlayer(t)) return true;
          }
        }
      }
    }
    return false;
  }
  /**
   * 内奸已经只剩 1 血、而且手里没牌：这一刀下去就是收人，不必再守"先打主忠"的规矩。
   */
  smartNeiFinishable(nei) {
    if (!nei) return false;
    try {
      if (nei.hp > 1) return false;
      if (typeof nei.countCards === "function" && nei.countCards("h") > 0) return false;
      return true;
    } catch (e) {
      return false;
    }
  }
  /**
   * 手上有没有"现在就能一刀带走"的杀：够得着的敌人只剩 1 血、而且手里没牌（没闪）。
   * 结姻/青囊这类要弃手牌的技能，遇到这种残血先让位——先把人杀了再谈回血。
   */
  smartHasLethalTarget(player) {
    if (!player || !game || !game.players) return false;
    let sha = [];
    try {
      sha = (player.getCards("h") || []).filter((c) => {
        const n = c && c.name;
        return typeof n === "string" && (n === "sha" || n === "huosha" || n === "leisha" || n === "jinglei" || n.indexOf("sha") >= 0);
      });
    } catch (e) {
      return false;
    }
    if (!sha.length) return false;
    for (const p of game.players) {
      if (!p || p === player) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      let a = 0;
      try {
        a = get.attitude(player, p);
      } catch (e) {
        a = 0;
      }
      if (a >= 0) continue;
      try {
        if (typeof player.inRange === "function" && !player.inRange(p)) continue;
      } catch (e) {
      }
      try {
        if (p.hp <= 1 && (typeof p.countCards !== "function" || p.countCards("h") === 0)) return true;
      } catch (e) {
      }
    }
    return false;
  }
  /**
   * 满血时结姻/青囊"值不值得回血"：场上有没有受伤的男性友方（态度>=0）。
   * 没有的话，满血用结姻只是烧两张手牌给别人（很可能还是敌人）加血。
   */
  smartHasHealAlly(player, maleOnly) {
    if (!player || !game || !game.players) return false;
    for (const p of game.players) {
      if (!p || p === player) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      if (maleOnly) {
        try {
          if (typeof p.hasSex === "function" && !p.hasSex("male")) continue;
        } catch (e) {
          continue;
        }
      }
      if (p.hp >= p.maxHp) continue;
      let a = 0;
      try {
        a = get.attitude(player, p);
      } catch (e) {
        a = 0;
      }
      if (a >= 0) return true;
    }
    return false;
  }
  /** 结姻专用：场上有没有受伤的男性友方（态度>=0） */
  smartHasHealWorthTarget(player) {
    return get.smartHasHealAlly(player, true);
  }
  /**
   * 额外回合/强增益（放权这类）的目标门槛：必须是明确友方，且没有明显嫌疑。
   * 2026-12-05 修18：原来只要 attitude>0 就能给，身高 0.4 的"身份未明者"也会被放权，
   * 实测主公把自己的额外回合送给了正在偷他牌的张郃。
   */
  smartBoostTargetOk(player, target) {
    if (!player || !target || target === player) return false;
    if (target.hasJudge && target.hasJudge("lebu")) return false;
    let att = 0;
    try {
      att = get.attitude(player, target);
    } catch (e) {
      att = 0;
    }
    if (att < 2.5) return false;
    let sus = 0;
    try {
      sus = get.smartTraitorScoreExcluding ? get.smartTraitorScoreExcluding(target, player) : 0;
    } catch (e) {
      sus = 0;
    }
    if (sus >= 1.5) return false;
    // 修22：主公的额外回合/强增益，只能给"行为上明确站主忠"的人。
    // 实测刘禅把放权连续 6 次给了内奸貂蝉：态度是正的、嫌疑是 0，但立场从未表过。
    if (player.identity === "zhu") {
      let side = "?";
      try {
        side = get.smartEvidenceSide ? get.smartEvidenceSide(target) : "?";
      } catch (e) {
        side = "?";
      }
      if (side !== "M") return false;
      if (att < 3) return false;
      if (sus >= 1.2) return false;
      let ev = 0;
      try {
        const evd = get.smartNeiEvidence ? get.smartNeiEvidence(target, player) : 0;
        ev = evd && typeof evd === "object" ? evd.score || 0 : evd || 0;
      } catch (e) {
        ev = 0;
      }
      if (ev >= 2) return false;
    }
    return true;
  }
  /**
   * 结姻/青囊自检：记下谁给谁回了血、当时态度多少、自己是不是满血。
   * 内奸满血把两张牌烧给主公（孙尚香实测）从这条一眼能看出来。
   */
  smartNoteJieyin(player, target, cards) {
    if (lib.smartAI === false || !player || !target || typeof _status === "undefined") return;
    const d = _status.smartDebug || (_status.smartDebug = { items: [], events: [] });
    if (!d.healSmall) d.healSmall = [];
    if (d.healSmall.length >= 30) return;
    let a = 0;
    try {
      a = get.attitude(player, target);
    } catch (e) {
      a = 0;
    }
    d.healSmall.push({
      round: game && game.roundNumber || 0,
      who: (get.translation(player) || player.name) + "(" + (player.identity || "-") + ")",
      to: (get.translation(target) || target.name) + "(" + (target.identity || "-") + ")",
      att: Math.round(a * 100) / 100,
      selfHp: player.hp + "/" + player.maxHp,
      cards: (cards || []).map((c) => get.translation(c && c.name) || "-").join("、")
    });
  }
  /**
   * 内奸嫌疑（2026-12-04 修14 重写）：只统计全场看得见的定向行为，对所有人生效，
   * 不再读目标的底牌身份。原写法有两处"先入为主"：
   *   ① 嫌疑分只对 identity==="nei" 的人返回非零——忠臣做了一模一样的动作永远是 0；
   *   ② "主忠/反贼"按底牌归类。现在改为按公开信息归类：
   *      主公＝公开；已死亡/已亮明的反贼＝公开；其余人按行为立场（救主、打明反＝像主忠；打主公＝像反贼）。
   * 缓存里按"受害者"分开记分量，smartTraitorScoreExcluding 可以把"打观察者自己"的那部分剔掉
   * （那部分已经由 smartHitMe 的 -5 计过，不能重复扣）。
   */
  // 修166（用户口径）：读取全局记忆里的「态度逆转次数」（pro↔anti 切换累计）。
  smartAttRev166(player) {
    if (!player || !game) return 0;
    try {
      const m = game._smartAttRev166;
      if (m) {
        const k201 = get.smartIdKey(player);
        if (typeof m[k201] === "number") return m[k201];
        const k = player.playerid || player.name || "";
        if (typeof m[k] === "number") return m[k];
      }
    } catch (e166) { }
    return 0;
  }
  smartTraitorScore(player, exclude) {
    try { if (get.smartNeiDeadPublic151 && get.smartNeiDeadPublic151()) return 0; } catch (e151) {
    }
    const parts = get.smartTraitorParts(player);
    if (!parts) return 0;
    return get.smartTraitorAssemble(player, parts, exclude, true);
  }
  /** 去掉"打观察者自己"的部分，并且不计"空过"这类手牌层面的加分（别人看不见他手里有什么）。 */
  smartTraitorScoreExcluding(player, viewer) {
    try { if (get.smartNeiDeadPublic151 && get.smartNeiDeadPublic151()) return 0; } catch (e151) {
    }
    const parts = get.smartTraitorParts(player);
    if (!parts) return 0;
    return get.smartTraitorAssemble(player, parts, viewer, false);
  }
  smartTraitorAssemble(player, parts, exclude, withExtra) {
    const sit = get.smartSituation(player);
    const wM = Math.max(0.2, 1 - Math.max(0, sit) * 0.6 + Math.max(0, -sit) * 1.2);
    const exKey = exclude ? exclude.playerid || exclude.name : null;
    let dmgM = 0, ctrlM = 0, dmgF = 0, ctrlF = 0;
    const hitM = [], hitF = [];
    let helper = 0;
    const totalRounds = (_status.globalHistory || []).length;
    for (const k in parts.v) {
      const entry = parts.v[k];
      if (!entry) continue;
      if (k === exKey) continue;
      for (const side of ["M", "F"]) {
        let dmg = 0, ctrl = 0;
        const atk = [];
        if (entry.side === side) {
          dmg += entry.dmg;
          ctrl += entry.ctrl;
          for (const r of entry.atk) if (atk.indexOf(r) < 0) atk.push(r);
        }
        const snap = entry.bySide && entry.bySide[side];
        if (snap) {
          const w = Math.exp(-Math.max(0, totalRounds - snap.round) / 3);
          dmg += snap.dmg * w;
          ctrl += snap.ctrl * w;
          for (const r of snap.atk) if (atk.indexOf(r) < 0) atk.push(r);
        }
        if (side === "M") {
          dmgM += dmg;
          ctrlM += ctrl;
          helper += dmg * 2 + ctrl;
          for (const r of atk) hitM.push(r);
        } else {
          dmgF += dmg;
          ctrlF += ctrl;
          for (const r of atk) hitF.push(r);
        }
      }
    }
    if (dmgM > 0) helper += 1;
    let score = (dmgM * 1.6 + ctrlM * 0.7) * wM;
    if (hitM.length && hitF.length) {
      const m0 = Math.min.apply(null, hitM);
      const f0 = Math.min.apply(null, hitF);
      if (Math.abs(m0 - f0) >= 1) score += 1.2;
    }
    if (sit > 0.25 && dmgF > 0 && dmgM + ctrlM > 0) score += 0.4;
    if (parts.shandian && sit >= -0.25) score += 2;
    // 修30：弃牌定案——明朗局面下把攻击牌/能帮主忠的团体牌扔掉，一次记满，不再慢慢累加
    try {
      const tossPts = player.storage && player.storage.smartToss && player.storage.smartToss.pts || 0;
      if (tossPts > 0) score += Math.min(6, tossPts);
    } catch (e) {
    }
    score = Math.min(6, Math.round(score * 100) / 100);
    parts.score = score;
    parts.helper = Math.min(8, Math.round(helper * 10) / 10);
    if (withExtra) score += Math.min(8, parts.extra || 0);
    return Math.round(score * 100) / 100;
  }
  /**
   * 行为立场归类（只用公开信息）：
   *   M＝主公，或行为像主忠的人（救过主公、打过已亮明的反贼）；
   *   F＝已死亡/已亮明的反贼，或行为像反贼的人（打过主公）；
   *   ?＝还看不出来，这种人被打不算任何一方的罪证。
   */
  smartEvidenceSide(t) {
    if (!t) return "?";
    if (t.identity === "zhu" || t === game.zhu) return "M";
    // 修95：身份一旦公开（亮明 / 阵亡公开），就是全场都看得见的事实，按公开身份归档。
    let shown95 = false;
    try {
      shown95 = !!(t.identityShown || (typeof t.isAlive === "function" && !t.isAlive()));
    } catch (e) {
      shown95 = false;
    }
    if (shown95) {
      if (t.identity === "zhong" || t.identity === "mingzhong") return "M";
      if (t.identity === "fan") return "F";
      if (t.identity === "nei") return "?";
    }
    // 4.0.1（用户口径·局外推定优先）：目标侧先认身份引擎已经公开/推定出来的忠/反，再退回旧 stance。
    // 内奸明确不归入主忠/反任何一侧；引擎能给出 zhong/fan 时不再被旧 pro/anti 阈值（±0.3）带偏。
    let r401s = "";
    try {
      r401s = (typeof get.smartIdRoleOf === "function" ? (get.smartIdRoleOf(t) || "") : "");
    } catch (e401s) { r401s = ""; }
    if (r401s === "zhong") return "M";
    if (r401s === "fan") return "F";
    if (r401s === "nei") return "?";
    let s = 0;
    try {
      s = get.smartStance(t);
    } catch (e) {
      s = 0;
    }
    if (s >= 0.3) return "M";
    if (s <= -0.3) return "F";
    return "?";
  }
  // 修60：某人对"主忠侧"的实际伤害 / 控制牌数（拆、顺、乐、兵）
  // 修195（用户口径）：旧账本里的“M 侧”只认主公本人或身份引擎已定性的忠臣，
  // 不再把旧排行/立场推出来的“像 M”当成真主忠——否则真反曹操被排进忠位后，打他的大乔会被记成打主忠。
  smartIsMainSideTarget195(t) {
    if (!t) return false;
    if (game && (t === game.zhu || t.identity === "zhu")) return true;
    try {
      const r195 = get.smartIdRoleOf(t) || "";
      return r195 === "zhu" || r195 === "zhong" || r195 === "mingzhong";
    } catch (e195m) {
      return false;
    }
  }
  smartHurtMain(p) {
    const out = { dmg: 0, ctrl: 0 };
    try {
      const parts = get.smartTraitorParts(p);
      const v = (parts && parts.v) || {};
      const byK195 = {};
      for (const q195 of (game.players || []).concat(game.dead || [])) {
        if (q195) { try { byK195[get.smartIdKey(q195)] = q195; } catch (e195k) { } }
      }
      for (const k in v) {
        if (!get.smartIsMainSideTarget195(byK195[k])) continue;
        const e = v[k];
        if (!e) continue;
        if (e.side === "M") {
          out.dmg += e.dmg || 0;
          out.ctrl += e.ctrl || 0;
        }
        const old = e.bySide && e.bySide.M;
        if (old) {
          out.dmg += old.dmg || 0;
          out.ctrl += old.ctrl || 0;
        }
      }
    } catch (e) {
    }
    return out;
  }
  /**
   * 修97：他对主公/主忠"出过攻击牌"的回合数（杀/决斗/火攻/借刀/挑衅…，含被闪掉没掉血的）。
   * 账本里本来就有这条（atk 记的是"对 M 侧出过攻击牌的轮次"），但过去只有 dmg/ctrl 参与打分，
   * 于是「对主公出了一刀、被闪掉」= 一点证据都没有：孙尚香第1轮杀主公、第3轮又杀主公，
   * 公孙瓒(忠) 对她的态度却从 -6.40 被抬到 +0.80，手里两张杀两轮全弃（r22:21 公孙瓒局）。
   * 主公身份全场公开，朝他出杀是全场可见的跳反，必须算硬证据。
   */
  smartAtkMain(p) {
    if (!p) return 0;
    let n = 0;
    try {
      const parts = get.smartTraitorParts(p);
      const v = (parts && parts.v) || {};
      const byK195 = {};
      for (const q195 of (game.players || []).concat(game.dead || [])) {
        if (q195) { try { byK195[get.smartIdKey(q195)] = q195; } catch (e195k2) { } }
      }
      for (const k in v) {
        // 修195：只数对主公本人或身份引擎已定忠臣出的攻击牌，不把“打旧排行硬队友”算成打主忠。
        if (!get.smartIsMainSideTarget195(byK195[k])) continue;
        const e = v[k];
        if (!e) continue;
        if (e.side === "M" && e.atk && e.atk.length) n += e.atk.length;
        const old = e.bySide && e.bySide.M;
        if (old && old.atk && old.atk.length) n += old.atk.length;
      }
    } catch (e) {
    }
    return n;
  }
  /**
   * 修119：这次「过河拆桥/顺手牵羊」是不是在帮对方清判定区。
   * 事后重算时对方判定区可能已经空了（乐被拆掉就没了），只看 t.judging 会漏；
   * 早先的兜底只认"本轮这个角色掉了张乐/兵/闪电"，可分不清是被人拆掉还是自己判定过期扔掉，
   * 于是主忠把帮自己解乐的忠臣记成拆主——12-14 那局张郃(忠) 拆孙权(主) 头上的乐，孙权 −4.00 反手一刀。
   * 现在直接顺着 cardMove 里那条 lose 事件的父事件往上找：
   * 只要动手的是 discardPlayerCard / gainPlayerCard（拆、顺），并且它的发放者就是 source，并且掉的是判定区的延时牌，
   * 这次拆/顺就算帮忙。自然判定过期走的是判定阶段，父事件里没有拆/顺，不会被误判成帮忙。
   */
  // 修181：目标是不是孙尚香（含界孙尚香等衍生版）。拆/顺她的装备会触发枭姬补牌，不算敌对。
  smartIsSunshangxiang181(p) {
    if (!p) return false;
    try {
      if (typeof p.hasSkill === "function" && (p.hasSkill("xiaoji") || p.hasSkill("jdsbxiaoji"))) return true;
    } catch (e) {
    }
    try {
      if (/sunshangxiang/i.test(String(p.name || ""))) return true;
    } catch (e) {
    }
    try {
      if (String(get.translation(p) || "").indexOf("孙尚香") >= 0) return true;
    } catch (e) {
    }
    return false;
  }
  // 修181：把一条 lose/loseAsync 记录绑定到具体的顺/拆 useCard 事件，避免同一轮多次顺拆串账。
  smartCardMoveOfUse181(mv, useEvt, source, victim) {
    if (!mv) return false;
    try {
      let cur = typeof mv.getParent === "function" ? mv.getParent() : null;
      let guard = 0;
      let cardEvt = null;
      let by = null;
      let ancestorUseId = null;
      while (cur && guard++ < 24) {
        if (useEvt) {
          try {
            if (cur === useEvt) return true;
            if (cur.id != null && useEvt.id != null && cur.id === useEvt.id) return true;
          } catch (e) {
          }
        }
        let nm = null;
        try { nm = cur.name; } catch (e) { nm = null; }
        if (nm === "useCard" && cur.id != null) ancestorUseId = cur.id;
        if (nm === "guohe" || nm === "shunshou") {
          cardEvt = cur;
          by = cur.player || by;
        }
        if (!by && (nm === "discardPlayerCard" || nm === "gainPlayerCard")) by = cur.player || null;
        cur = typeof cur.getParent === "function" ? cur.getParent() : null;
      }
      if (!useEvt) return !!(by && (!source || by === source));
      if (ancestorUseId != null && useEvt.id != null && ancestorUseId !== useEvt.id) return false;
      if (cardEvt && victim) {
        let samePlayer = !source || by === source;
        let hasVictim = true;
        try {
          if (cardEvt.targets && cardEvt.targets.length) hasVictim = cardEvt.targets.indexOf(victim) >= 0;
        } catch (e) {
        }
        let sameCard = true;
        try {
          const a = cardEvt.card;
          const b = useEvt && useEvt.card;
          if (a && b) {
            if (a !== b) {
              const ac = a.cards;
              const bc = b.cards;
              if (ac && bc && ac.length && bc.length) {
                sameCard = ac.length === bc.length && ac.every((c) => bc.indexOf(c) >= 0);
              } else {
                sameCard = a.name === b.name && a.suit === b.suit && a.number === b.number;
              }
            }
          } else if (a || b) sameCard = false;
        } catch (e) {
          sameCard = false;
        }
        if (samePlayer && hasVictim && sameCard) return true;
      }
    } catch (e) {
    }
    return false;
  }
  /**
   * 修181：顺/拆只认结算结果，不看中途 useCard：
   *   判定区掉乐/兵（含国色把方片挂成乐）＝ help；判定区掉闪电＝不记；
   *   掉手牌/装备＝ harmCtrl；掉孙尚香装备＝不记（会给她送枭姬补牌）。
   * 返回 "help" | "harm" | "none"。没有对应 lose 记录（被无懈/没拿到牌/结算中）一律 none。
   */
  smartGuoheShunResult181(useEvt, source, victim, round) {
    try {
      if (!victim || !round) return "none";
      let found = false;
      let helpJudge = false;
      let hasHand = false;
      let hasEquip = false;
      for (const mv of round.cardMove || []) {
        if (!mv || !mv.player || mv.player !== victim) continue;
        if (mv.name !== "lose" && mv.name !== "loseAsync") continue;
        if (!get.smartCardMoveOfUse181(mv, useEvt, source, victim)) continue;
        found = true;
        let js = Array.isArray(mv.js) ? mv.js : [];
        let es = Array.isArray(mv.es) ? mv.es : [];
        let hs = Array.isArray(mv.hs) ? mv.hs : [];
        let ss = Array.isArray(mv.ss) ? mv.ss : [];
        if (!js.length && !es.length && !hs.length && !ss.length && Array.isArray(mv.cards)) {
          const fj = [], fe = [], fh = [];
          for (const c of mv.cards) {
            const o = c && c.original;
            if (o === "j") fj.push(c);
            else if (o === "e") fe.push(c);
            else if (o === "h" || o === "s") fh.push(c);
          }
          js = fj; es = fe; hs = fh;
        }
        for (const c of js) {
          let nm = "";
          try {
            const vc = mv.vcard_map && typeof mv.vcard_map.get === "function" ? mv.vcard_map.get(c) : null;
            if (vc && vc.name) nm = vc.name;
          } catch (e) {
          }
          if (!nm) {
            try { nm = c && c.name || ""; } catch (e) { nm = ""; }
          }
          // 乐/兵：哪怕本体是方片（国色），虚拟牌名按 lebu/bingliang 认；闪电和其他判定牌不记。
          if (nm === "lebu" || nm === "bingliang") helpJudge = true;
        }
        if (hs.length || ss.length) hasHand = true;
        if (es.length) hasEquip = true;
      }
      if (!found) return "none";
      if (helpJudge) return "help";
      if (hasHand) return "harm";
      if (hasEquip) return get.smartIsSunshangxiang181(victim) ? "none" : "harm";
      return "none";
    } catch (e) {
      return "none";
    }
  }
  smartJudgeHelp(source, victim, round, useEvt) {
    return get.smartGuoheShunResult181(useEvt, source, victim, round) === "help";
  }
  /**
   * 修126：这张牌是不是「被别人技能强制打出来的」。
   * 【埋祸】（杨芷）：你一刀砍过去，她把这张杀收进你的武将牌（maihuo_effect），
   * 到你出牌阶段开始时由引擎逼你把这张杀对她用出去。牌是货真价实的实体牌，
   * 修124 的虚拟牌豁免拦不住，账本就把这一下记成「你主动打她」。
   * rpc0225：吉本/PE钟会 账上杨芷是 +4.50 的队友，却被记成围杀，杨芷反过来把
   * 两人从 4.75 掉到 0.00——一局反贼互砍。返回中文技能名，非强制返回 null。
   */
  smartForcedUse(evt) {
    if (!evt) return null;
    const forced = { maihuo_effect: "埋祸" };
    // 修128：【纵害】（衰曹节王甫）结算完会让"被濒死角色点名为救援者"的人挨 1 点，伤害来源在引擎里
    // 挂在技能持有者身上。点谁去救是濒死那个人的选择，不是王甫的选择，所以这一下和埋祸同族：
    // 机械/被动伤害一律不入敌意账。rpc0238 里忠臣王甫因此被记成"主动伤害主公"两次（第1/3轮）。
    const forcedBySkill = (nm) => {
      if (!nm) return null;
      if (forced[nm]) return forced[nm];
      if (/zonghai/.test(nm)) return "纵害";
      return null;
    };
    try {
      const hit0 = forcedBySkill(evt.skill);
      if (hit0) return hit0;
    } catch (e) {
    }
    let e = evt;
    for (let i = 0; i < 5; i++) {
      try {
        e = e && typeof e.getParent === "function" ? e.getParent(1) : e && e.parent;
      } catch (err) {
        return null;
      }
      if (!e) return null;
      const name = e.name;
      if (forced[name]) return forced[name];
      // 走到阶段/全局层就停，别把同一阶段里别的技能事件当成本张牌的父事件
      if (name === "phaseUse" || name === "phase" || name === "game") return null;
    }
    return null;
  }
  /**
   * 修136：这张牌是不是【离间】这类技能逼出来的，以及是谁逼的。
   * 离间由貂蝉指定两名男性，令其中一人"视为对另一人使用【决斗】"——出牌的是被指定的那个人，
   * 主意却是发动者出的。身份账本只认 useCard 的 player，于是忠臣黄忠被离间逼着跟主公决斗，
   * 被记成"主动打主公"，主公对他 2.70→−4.00→−5.00，第 3 轮铁索连环把最后一个忠臣连上。
   * 返回 { skill: 中文名, by: 发动者 } 或 null。驱虎（拼点双方都自愿）按用户口径不在此列。
   */
  smartForceSrc(evt) {
    if (!evt) return null;
    let e = evt;
    for (let i = 0; i < 6; i++) {
      try {
        e = e && typeof e.getParent === "function" ? e.getParent(1) : e && e.parent;
      } catch (err) {
        return null;
      }
      if (!e) return null;
      const nm = String(e.skill || e.name || "");
      if (/^(re_|old_|new_)?lijian$|^sblijian$/.test(nm)) return { skill: "离间", by: e.player || null };
      if (e.name === "phaseUse" || e.name === "phase" || e.name === "game") return null;
    }
    return null;
  }
  smartTraitorParts(player) {
    if (lib.smartAI === false || !player || !player.storage) return null;
    const st = player.storage.smartTraitor || (player.storage.smartTraitor = { score: 0, extra: 0, version: "", v: {} });
    if (typeof st.extra !== "number") st.extra = 0;
    if (!game || !game.zhu || typeof _status === "undefined") return st;
    const rounds = _status.globalHistory || [];
    let useCount = 0;
    let dmgCount = 0;
    let moveCount = 0;
    for (const round of rounds) {
      if (!round) continue;
      if (round.useCard) useCount += round.useCard.length;
      if (round.damage) dmgCount += round.damage.length;
      if (round.cardMove) moveCount += round.cardMove.length;
    }
    // 修194c：旧账本也要读真实伤害（actionHistory[].damage），否则无原牌的技能伤害永远不入账。
    let dmgBy145 = {};
    try { dmgBy145 = (get.smartDmgByRound145() || {}).byRound || {}; } catch (e145t) { dmgBy145 = {}; }
    let dmg145Count = 0;
    for (const kk145 in dmgBy145) dmg145Count += (dmgBy145[kk145] || []).length;
    const sitTier = Math.round(get.smartSituation(player) * 4);
    const histRev = game._smartHist && game._smartHist.version || "";
    const version = `${rounds.length}|${useCount}|${dmgCount}|${moveCount}|${sitTier}|${histRev}|${dmg145Count}`;
    if (st.version === version && st.v) return st;
    st.version = version;
    const v = {};
    const keyOf = (p) => p && (p.playerid || p.name) || "?";
    const add = (t, side, kind, ri, num) => {
      const k = keyOf(t);
      if (!v[k]) v[k] = { side, dmg: 0, ctrl: 0, atk: [], bySide: {}, lastRound: ri };
      if (v[k].side !== side) {
        const oldSide = v[k].side;
        const old = v[k].bySide[oldSide];
        const age = Math.max(0, ri - (v[k].lastRound ?? ri));
        const w = Math.exp(-age / 3);
        if (old) {
          old.dmg += v[k].dmg * w;
          old.ctrl += v[k].ctrl * w;
          for (const r of v[k].atk) if (old.atk.indexOf(r) < 0) old.atk.push(r);
          old.round = ri;
        } else {
          v[k].bySide[oldSide] = { side: oldSide, dmg: v[k].dmg * w, ctrl: v[k].ctrl * w, atk: v[k].atk.slice(), round: ri };
        }
        v[k].side = side;
        v[k].dmg = 0;
        v[k].ctrl = 0;
        v[k].atk = [];
      }
      if (kind === "dmg") v[k].dmg += num || 1;
      else if (kind === "ctrl") v[k].ctrl += 1;
      if (kind !== "ctrl" && v[k].atk.indexOf(ri) < 0) v[k].atk.push(ri);
      v[k].lastRound = ri;
    };
    const ATK = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "jiedao", "qizha", "jinglei", "tiaoxin", "luanwu"];
    const CTRL = ["guohe", "shunshou", "lebu", "bingliang"];
    let shandian = 0;
    let helpF = 0;
    // 修101b：giftF 只记"主动把牌送给反贼"（仁德/好施/遗计/节命）。
    // 五谷丰登/桃园结义是全场发牌发血，谁先摸、谁伤得重都可能变，不能当成"给反贼送牌"的证据。
    let giftF = 0;
    const firstHit = game._smartHist && game._smartHist.first || {};
    const myKey = keyOf(player);
    const victimAggro = (t) => {
      let best = Infinity;
      for (const q of (game.players || []).concat(game.dead || [])) {
        if (!q || q === t || q === player) continue;
        if (get.smartEvidenceSide(q) !== "M") continue;
        const r = firstHit[keyOf(q) + ">" + keyOf(t)];
        if (r !== void 0 && r < best) best = r;
      }
      return best;
    };
    const isRetaliation = (t, ri) => {
      const myFirst = firstHit[keyOf(t) + ">" + myKey];
      if (myFirst === void 0) return false;
      return victimAggro(t) <= myFirst;
    };
    for (let ri = 0; ri < rounds.length; ri++) {
      const round = rounds[ri];
      if (!round) continue;
      let roundRetal = false;
      if (round.useCard) {
        for (const evt of round.useCard) {
          const src = evt && evt.player;
          if (!src || src === player) continue;
          if (src !== game.zhu && get.smartEvidenceSide(src) !== "M") continue;
          const cn = evt.card && evt.card.name;
          if (!cn || ATK.indexOf(cn) < 0 && CTRL.indexOf(cn) < 0) continue;
          // 修95：主公/主忠的群体牌（南蛮、万箭、乱武、乱击）是"扫全场"，不是"针对你"。
          // 原来它也会给全场发一张还手豁免：主公第一轮一个南蛮，夏侯惇反手拆主公就被
          // 当成"还手"抹掉，标乐进眼里他一直是 0.00，顺手牵羊转头去顺下家的路人。
          if (cn === "nanman" || cn === "wanjian" || cn === "luanwu" || cn === "luanji") continue;
          if ((evt.targets || []).indexOf(player) >= 0) {
            // 修181：拆/顺我的判定区乐/兵、闪电、孙尚香装备都不算攻击，不触发还手豁免。
            if (cn === "guohe" || cn === "shunshou") {
              let gr181 = "harm";
              try { gr181 = get.smartGuoheShunResult181(evt, src, player, round); } catch (e181r) { gr181 = "harm"; }
              if (gr181 !== "harm") continue;
            }
            roundRetal = true;
            break;
          }
        }
      }
      if (round.useCard) {
        for (const evt of round.useCard) {
          if (!evt || evt.player !== player) continue;
          const card = evt.card;
          if (!card || !card.name) continue;
          const name = card.name;
          // 修148（用户口径④）：AOE（南蛮/万箭/乱武/乱击）一律不算判断依据，整条跳过。
          if (name === "nanman" || name === "wanjian" || name === "luanwu" || name === "luanji") {
            try { get.smartBump("aoeNoEvi148"); } catch (e148c) {
            }
            continue;
          }
          // 修124：离间/驱虎这类「被别人技能逼着出的牌」是虚拟牌（没有实体牌），
          // 不能算成出牌者本人的敌意证据。张飞局实测：姜维(忠) 被貂蝉【离间】逼着跟主张飞决斗，
          // 账本记成打主，主张飞对姜维 5.70→−4.00，第2轮反手一张决斗打自家忠臣。
          // 修35 在 _smartHist 那条链上早就加了这条豁免，只有这个老账本漏了。
          let virt124 = false;
          try {
            virt124 = !(card.cards && card.cards.length);
          } catch (e) {
            virt124 = false;
          }
          if (virt124) continue;
          // 修126：【埋祸】逼出来的杀是实体牌，虚拟牌豁免拦不住——按父事件名认出来跳过。
          let forced126 = null;
          try {
            forced126 = get.smartForcedUse(evt);
          } catch (e) {
            forced126 = null;
          }
          if (forced126) {
            try {
              get.smartBump("forcedUse");
            } catch (e) {
            }
            continue;
          }
          const targets = evt.targets || [];
          if (name === "shandian" || name === "fulei") {
            // 修73：这里原来数的是"把闪电贴给自己"，和内奸证据的方向正好相反——
            // 自己给自己贴闪电是自保/换牌的常规动作。实测 r21:10 夏侯惇(zhong) 贴自己闪电后
            // 嫌疑被抬到 2.88，主公袁绍对他的态度从 5.70 被夹到 -1.60，第 3 轮一刀把他砍死。
            // 真正像内奸的是"把闪电往主忠头上送"，所以只数贴给主公/主忠方的。
            if (targets.some((t) => t && t !== player && (t === game.zhu || get.smartEvidenceSide(t) === "M"))) shandian++;
            continue;
          }
          if (name === "tao" || name === "taoyuan" || name === "wugu") {
            if (name === "tao") {
              // 修102：反贼给反贼回血是正常配合，不算"帮反"（原来郭嘉给反贼队友回血也被记成帮反，
              // 第2轮黄忠就对郭嘉起了疑）。只有非反方的人拿桃去救反贼才记。
              let ownSide102 = "?";
              try {
                ownSide102 = get.smartEvidenceSide(player);
              } catch (e) {
                ownSide102 = "?";
              }
              if (ownSide102 !== "F") {
                for (const t of targets) {
                  if (!t || t === player) continue;
                  if (get.smartEvidenceSide(t) !== "F") continue;
                  helpF += 2;
                  // 修102：桃（含急救）救反贼＝主动资敌，和内奸送牌同级，进 giftF 走硬证据。
                  giftF += 1;
                }
              }
            }
            // 修101b：桃园/五谷是全场一起发牌发血，谁先摸、谁伤得重都可能变，
            // 不能算成"给反贼送牌"。这两张牌不再进 helpF/giftF，只由团体牌净收益那条单独管。
            continue;
          }
          const isAtk = ATK.indexOf(name) >= 0;
          const isCtrl = CTRL.indexOf(name) >= 0;
          if (!isAtk && !isCtrl) continue;
          for (const t of targets) {
            if (!t || t === player) continue;
            const side = get.smartEvidenceSide(t);
            if (side === "?") continue;
            // 修95：对主公本尊的进攻没有"还手"一说——上一条已经不再把主公的群体牌算成先手，
            // 这里再把主公从豁免里摘干净：拆主/杀主/贴乐兵就是明着跳反。
            if (side === "M" && t !== game.zhu && (roundRetal || isRetaliation(t, ri))) continue;
            // 修181：顺/拆只认结算结果——判定区乐/兵＝帮忙，闪电/孙尚香装备/无结果＝不记，手牌或装备＝敌对。
            if (isCtrl && (name === "guohe" || name === "shunshou")) {
              let gr181 = "harm";
              try { gr181 = get.smartGuoheShunResult181(evt, player, t, round); } catch (e181p) { gr181 = "harm"; }
              if (gr181 !== "harm") continue;
            }
            // 修66b：主忠把乐/兵贴到自己人身上是 AI 失误，不能算进“打主忠”
            if (side === "M" && isCtrl && (name === "lebu" || name === "bingliang") &&
              get.smartEvidenceSide(player) === "M") continue;
            add(t, side, isCtrl ? "ctrl" : "atk", ri, 0);
          }
        }
      }
      const dmgList145 = (round.damage && round.damage.length) ? round.damage : (dmgBy145[ri] || []);
      if (dmgList145.length) {
        // 修66b：只认本轮自己直接对目标出过的牌，转移/反弹/技能伤害不进“打主忠”
        const directT = {};
        for (const e2 of round.useCard || []) {
          if (!e2 || e2.player !== player) continue;
          const cn2 = e2.card && e2.card.name;
          if (!cn2 || (ATK.indexOf(cn2) < 0 && CTRL.indexOf(cn2) < 0)) continue;
          if (cn2 === "nanman" || cn2 === "wanjian" || cn2 === "luanwu" || cn2 === "luanji") continue;
          // 修124：虚拟牌（离间/驱虎逼出来的决斗等）不算"他自己直接对这个人出的牌"，
          // 否则下面的伤害循环会把这一下的掉血也归到他头上。
          const cs2 = e2.card && e2.card.cards;
          if (!cs2 || !cs2.length) continue;
          // 修126：埋祸逼出来的杀不能进 directT，否则下面的伤害循环会把这一下算成他的敌意。
          let forced126b = null;
          try {
            forced126b = get.smartForcedUse(e2);
          } catch (e) {
            forced126b = null;
          }
          if (forced126b) continue;
          for (const t2 of e2.targets || []) if (t2) directT[keyOf(t2)] = 1;
        }
        for (const evt of dmgList145) {
          if (!evt || evt.source !== player) continue;
          const tgt = evt.player;
          const num = typeof evt.num === "number" && isFinite(evt.num) ? evt.num : 1;
          if (!tgt || tgt === player || num <= 0) continue;
          // 修148：AOE 伤害不算判断依据。
          const cnD148 = (evt.card && evt.card.name) || "";
          if (cnD148 === "nanman" || cnD148 === "wanjian" || cnD148 === "luanwu" || cnD148 === "luanji") continue;
          // 修89：技能直接造成的伤害也是全场都看得见的敌意。
          // 张辽局：标乐进(fan)用【骁果】弃杀打主公蔡琰，useCard 里没有这张牌、damage 事件的 card 也是空，
          // 修66b 的"只认自己直接出过的牌"就把他整条跳反证据滤掉了——张辽眼里他仍是 0.00，
          // 【突袭】顺手偷了自己人一张牌。现在把"没有原牌"的伤害（即技能伤害）补进账本；
          // 铁索传导 / 流离 / 借刀转移都带原牌，仍然排除在外。
          // 修124：虚拟牌（离间/驱虎逼出来的决斗、决斗本身的伤害卡）造成的掉血不算他的敌意伤害。
          // 只有 evt.card 带实体牌、或者压根没有原牌（修89 的真技能伤害）才算。
          let virtD124 = false;
          try {
            const cnm124 = evt.card && evt.card.name;
            virtD124 = !!(cnm124 && cnm124 !== "nocard" && (!evt.card.cards || !evt.card.cards.length));
          } catch (e124v) {
            virtD124 = false;
          }
          if (virtD124) continue;
          // 修126：埋祸逼出来的杀打出的伤害同样不算他的敌意（伤害事件的父链里能找到 maihuo_effect）。
          let forcedD126 = null;
          try {
            forcedD126 = get.smartForcedUse(evt);
          } catch (e) {
            forcedD126 = null;
          }
          if (forcedD126) continue;
          let skillDmg89 = false;
          if (!directT[keyOf(tgt)]) {
            const cn89 = evt.card && evt.card.name;
            if (cn89 && cn89 !== "nocard") continue;
            skillDmg89 = true;
          }
          const side = get.smartEvidenceSide(tgt);
          if (side === "?") continue;
          if (side === "M" && tgt !== game.zhu && (roundRetal || isRetaliation(tgt, ri))) continue;
          add(tgt, side, "dmg", ri, num);
          if (skillDmg89) {
            try {
              get.smartBump("skillHit");
            } catch (e) {
            }
          }
        }
      }
      if (round.cardMove && round.cardMove.length) {
        const loseBy = new Map();
        const loseEv = new Map();
        const gainBy = new Map();
        const gainEv = new Map();
        for (const mv of round.cardMove) {
          if (!mv || !mv.cards || !mv.player) continue;
          if (mv.name === "lose") {
            for (const c of mv.cards) {
              if (!c) continue;
              if (!loseBy.has(c)) { loseBy.set(c, mv.player); loseEv.set(c, mv); }
            }
          } else if (mv.name === "gain") {
            for (const c of mv.cards) if (c && !gainBy.has(c)) { gainBy.set(c, mv.player); gainEv.set(c, mv); }
          }
        }
        // 修201（用户口径）：【放逐】本质是摸牌+翻面控制，不是把曹丕的牌送给反贼；任何放逐链路的摸牌/翻面都不记 anti/资敌。
        const isFangzhu201 = (evFz) => {
          for (let dep = 0; dep < 8 && evFz; dep++) {
            const nmFz = String(evFz.skill || evFz.name || "");
            if (nmFz.indexOf("fangzhu") >= 0 || nmFz.indexOf("放逐") >= 0) return true;
            evFz = evFz.parent || evFz._parent || null;
          }
          return false;
        };
        if (gainBy.size) {
          const seen = new Set();
          gainBy.forEach((gainer, card) => {
            if (gainer !== player) {
              const loser0 = loseBy.get(card);
              if (isFangzhu201(loseEv.get(card)) || isFangzhu201(gainEv.get(card))) return;
              // 修97c：只有"主动把牌送给反贼"才算帮反。原来只比 lose/gain 的牌面对象，
              // 摸牌阶段摸到别人刚弃进牌堆的同一张牌也会命中——华佗三次青囊弃牌（弃置不是送人），
              // 被算成 helpF=2，主公据此把他判成内奸，第 4 轮拆掉了他的绝影（r22:53）。
              if (loser0 && loser0 === player && get.smartEvidenceSide(gainer) === "F") {
                // 修102：反贼之间互相送牌是配合，不算"帮反"；只有非反方资敌才记。
                let ownSide102b = "?";
                try {
                  ownSide102b = get.smartEvidenceSide(player);
                } catch (e) {
                  ownSide102b = "?";
                }
                if (ownSide102b === "F") return;
                let gs97 = "";
                try {
                  let ev97 = loseEv.get(card);
                  for (let dep = 0; dep < 6 && ev97; dep++) {
                    const nm97 = ev97.skill || ev97.name || "";
                    if (["rende", "haoshi", "yiji", "jieming"].some((g97) => nm97.indexOf(g97) >= 0)) { gs97 = nm97; break; }
                    ev97 = ev97.parent || ev97._parent || null;
                  }
                } catch (e) {
                  gs97 = "";
                }
                if (gs97) {
                  helpF += 1;
                  giftF += 1;
                }
              }
              return;
            }
            const loser = loseBy.get(card);
            if (!loser || loser === player) return;
            if (get.smartEvidenceSide(loser) !== "M") return;
            if (round.useCard && round.useCard.some((e) => e && e.player === player && CTRL.indexOf(e.card && e.card.name) >= 0 && (e.targets || []).indexOf(loser) >= 0)) return;
            const lk = keyOf(loser) + "#" + ri;
            if (seen.has(lk)) return;
            seen.add(lk);
            add(loser, "M", "ctrl", ri, 0);
            const th = game._smartTheft || (game._smartTheft = []);
            if (th.length < 40) th.push({ round: game.roundNumber || 0, who: get.translation(player) || player.name, to: get.translation(loser) || loser.name, card: get.translation(card && card.name) || "-" });
          });
        }
      }
    }
    st.v = v;
    st.shandian = shandian;
    st.helpF = helpF;
    st.giftF = giftF;
    get.smartTraitorAssemble(player, st, null, true);
    return st;
  }
  /**
   * 反贼视角：这个人对主忠的敌意有多强（打主公/忠臣、伤主忠），用来判断“是不是可以暂时合作的对象”。
   * 借 smartTraitorScore 的那次历史扫描顺带算出 helper，不额外扫全局历史。
   */
  /**
   * 修21：内奸的"公开行为证据"。不读底牌身份，只数全场都看得见的动作：
   *   ① 帮过反：对反贼阵营用过桃/桃园/五谷，或直接把牌送给反贼；
   *   ② 反没死光就先打忠：对主忠阵营造成伤害/控制，且此时还有反贼活着；
   *   ③ 摆烂不打反：反贼还活着，自己却有 ≥2 次"有进攻牌不出"。
   * 返回 {score, reasons, hitM, helpF, idle, fanAlive}，score≥2 视为"有理由动手"。
   */
  smartNeiEvidence(target, viewer) {
    if (!target) return { score: 0, reasons: [], hitM: 0, helpF: 0, idle: 0, fanAlive: 0 };
    viewer = viewer || target;
    let parts = null;
    try {
      parts = get.smartTraitorParts(target);
    } catch (e) {
      parts = null;
    }
    const totalRounds = (_status.globalHistory || []).length;
    let hitM = 0;
    const v = parts && parts.v || {};
    for (const k in v) {
      const entry = v[k];
      if (!entry) continue;
      let dmg = 0, ctrl = 0;
      if (entry.side === "M") {
        dmg += entry.dmg;
        ctrl += entry.ctrl;
      }
      const snap = entry.bySide && entry.bySide.M;
      if (snap) {
        const w = Math.exp(-Math.max(0, totalRounds - snap.round) / 3);
        dmg += snap.dmg * w;
        ctrl += snap.ctrl * w;
      }
      hitM += dmg + ctrl * 0.5;
    }
    const fanAlive = get.smartPublicRoleCount(viewer, "fan");
    let idle = 0;
    if (viewer === target) {
      try {
        idle = Math.max(0, (target.storage && target.storage.smartTraitor && target.storage.smartTraitor.extra) || 0) / 1.5;
      } catch (e) {
        idle = 0;
      }
    }
    const helpF = parts && parts.helpF || 0;
    const viewerKey = viewer.playerid || viewer.name || "?";
    const ver = viewerKey + "|" + (parts && parts.version || "") + "|" + fanAlive + "|" + idle + "|" + helpF + "|" + ((target.storage && target.storage.smartToss && target.storage.smartToss.pts) || 0);
    try {
      target._smartEvd = target._smartEvd || {};
      if (target._smartEvd[viewerKey] && target._smartEvd[viewerKey].ver === ver) return target._smartEvd[viewerKey].val;
    } catch (e) {
    }
    let score = 0;
    const reasons = [];
    if (helpF >= 1) {
      score += Math.min(4, 2 * helpF);
      reasons.push("帮过反");
    }
    if (hitM >= 2 && fanAlive > 0) {
      score += 2.5;
      reasons.push("反未死光先打忠");
    } else if (hitM >= 1 && fanAlive >= 2) {
      score += 1;
      reasons.push("对主忠动手");
    }
    if (idle >= 2 && fanAlive > 0) {
      score += 2;
      reasons.push("摆烂不打反");
    }
    // 修30：弃牌定案——明朗局面下扔掉攻击牌/能帮主忠的团体牌，只记理由不重复加分（分已在嫌疑分里）
    try {
      const toss = target.storage && target.storage.smartToss;
      if (toss && toss.pts > 0 && toss.reason && reasons.indexOf(toss.reason) < 0) reasons.push(toss.reason);
    } catch (e) {
    }
    const val = { score: Math.round(score * 100) / 100, reasons, hitM, helpF, idle, fanAlive };
    try {
      target._smartEvd[viewerKey] = { ver, val };
    } catch (e) {
    }
    return val;
  }
  /**
   * 修21：内奸能不能打主公——只允许"打了也打不死、且打了对自己有利"的情况：
   *   主公 ≥3 血（一刀不死）、内奸自己 >1 血、反贼已死光 / 主忠明显占优 / 主忠人数压过反贼。
   */
  /**
   * 内奸的“天平”：按信念概率把场上分成主忠侧与反贼侧，算两边的力量对比。
   * 力量 = 材料（血/手牌/装备）× 血量权重，只用来判断“哪边强”，不用于具体出牌。
   */
  smartNeiBalance(nei) {
    if (lib.smartAI === false || !nei || !game || !game.players) return null;
    let key = "nb|" + (nei.playerid || nei.name);
    // 修195：缓存键改跟身份引擎版本走，不再依赖信念引擎后验（去信念引擎参与敌我/局势判断）。
    try {
      const eng195 = get.smartIdEngine();
      key += "|" + ((eng195 && eng195.ver) || "") + "|" + ((game && game._smartZhuHelpRev) || 0);
    } catch (e195) {
    }
    const store = get._smartNeiBalStore || (get._smartNeiBalStore = new Map());
    if (store.has(key)) return store.get(key);
    let main = 0, rebel = 0, mainAlive = 0, rebelAlive = 0;
    let plan132 = null;
    try {
      plan132 = get.smartIdPlan();
    } catch (e) {
      plan132 = null;
    }
    const alive132 = (p) => !!p && !(typeof p.isAlive === "function" && !p.isAlive());
    // 修132（用户口径）：局势平衡按"真实还剩多少人"算，不再用信念后验。
    // 身份配额是公开的（8 人局 1 主 2 忠 4 反 1 内），阵亡身份全场公开，所以：
    //   主忠存活 = 活主 + (配额忠 − 已死忠)
    //   反贼存活 = 配额反 − 已死反
    // 开局就是 (3−4)/3 = −0.33（反略占优），死一个反变成 (3−3)/3 = 0。
    let planOK132 = false;
    try {
      planOK132 = !!(plan132 && (plan132.fan > 0 || plan132.zhong > 0) && plan132.total >= 4);
    } catch (e) {
      planOK132 = false;
    }
    if (planOK132) {
      let deadZhu132 = 0, deadZhong132 = 0, deadFan132 = 0;
      const dead132 = [];
      try {
        for (const p of (game.dead || [])) if (p) dead132.push(p);
      } catch (e) {
      }
      try {
        for (const p of (game.players || [])) {
          if (p && typeof p.isAlive === "function" && !p.isAlive()) dead132.push(p);
        }
      } catch (e) {
      }
      const seen132 = {};
      for (const p of dead132) {
        const k132 = p.playerid != null ? "p" + p.playerid : "n" + (p.name || "?");
        if (seen132[k132]) continue;
        seen132[k132] = 1;
        if (p.identity === "zhu") deadZhu132++;
        else if (p.identity === "fan") deadFan132++;
        else if (p.identity === "zhong" || p.identity === "mingzhong") deadZhong132++;
      }
      const zhuAlive132 = alive132(game.zhu) ? 1 : Math.max(0, (plan132.zhu || 1) - deadZhu132);
      mainAlive = zhuAlive132 + Math.max(0, (plan132.zhong || 0) - deadZhong132);
      rebelAlive = Math.max(0, (plan132.fan || 0) - deadFan132);
      // 材料：已经公开身份的按人算，身份未定的按"剩余名额比例"分摊到两边
      let knownM132 = 0, knownF132 = 0, unknownMat132 = 0;
      let knownMainAlive132 = 0, knownRebelAlive132 = 0;
      try {
        for (const p of (game.players || [])) {
          if (!p || p === nei || !alive132(p)) continue;
          const mat132 = get.smartMaterial(p, null) || 0;
          const hpW132 = typeof p.hp === "number" ? Math.max(0.3, Math.min(6, p.hp)) : 1;
          const w132 = mat132 * hpW132;
          const isZhu132 = p === game.zhu || p.identity === "zhu";
          const shown132 = !!(p.identityShown || (typeof p.isAlive === "function" && !p.isAlive()));
          const shownM132 = isZhu132 || (shown132 && (p.identity === "zhong" || p.identity === "mingzhong"));
          const shownF132 = shown132 && p.identity === "fan" && !isZhu132;
          if (shownM132) {
            knownM132 += w132;
            knownMainAlive132++;
          } else if (shownF132) {
            knownF132 += w132;
            knownRebelAlive132++;
          } else {
            unknownMat132 += w132;
          }
        }
      } catch (e) {
      }
      const mSlots132 = Math.max(0, mainAlive - knownMainAlive132);
      const fSlots132 = Math.max(0, rebelAlive - knownRebelAlive132);
      const denom132 = mSlots132 + fSlots132;
      const mShare132 = denom132 > 0 ? mSlots132 / denom132 : 0.5;
      main = knownM132 + unknownMat132 * mShare132;
      rebel = knownF132 + unknownMat132 * (1 - mShare132);
    } else {
      // 修195：无配额表的模式也不再用信念后验分阵营；只认身份引擎已定死的人，未定者材料两边均摊（不定身份）。
      try {
        for (const p of game.players) {
          if (!p || p === nei) continue;
          if (typeof p.isAlive === "function" && !p.isAlive()) continue;
          let rp195 = "";
          try { rp195 = get.smartIdRoleOf(p) || (p.identityShown ? p.identity : "") || ""; } catch (e195r) { rp195 = ""; }
          const mat = get.smartMaterial(p, null) || 0;
          const hpW = typeof p.hp === "number" ? Math.max(0.3, Math.min(6, p.hp)) : 1;
          const w = mat * hpW;
          if (rp195 === "zhu" || rp195 === "zhong" || rp195 === "mingzhong") {
            main += w;
            mainAlive++;
          } else if (rp195 === "fan") {
            rebel += w;
            rebelAlive++;
          } else {
            main += w * 0.5;
            rebel += w * 0.5;
          }
        }
      } catch (e) {
      }
    }    const total = main + rebel;
    const matBias = total > 0 ? (main - rebel) / total : 0;
    // 修28：人数差必须能压过材料差。4 反 3 主忠 和 3 反 3 主忠 是两种完全不同的局面，
    // 只按血/牌算，内奸会在人数已经一边倒的时候还判成“均势”，谁也不敢动。
    const countBias = Math.max(-1, Math.min(1, (mainAlive - rebelAlive) / 3));
    const bias = Math.max(-1, Math.min(1, matBias * 0.35 + countBias * 0.65));
    const out = {
      main: main,
      rebel: rebel,
      matBias: matBias,
      countBias: countBias,
      bias: bias,
      mainAlive: mainAlive,
      rebelAlive: rebelAlive
    };
    if (store.size > 64) store.clear();
    store.set(key, out);
    return out;
  }
  smartNeiMayHitZhu(nei, zhu) {
    if (!nei || !zhu || nei === zhu) return false;
    if (nei.identity !== "nei") return false;
    // 修150c：先数「只剩主内」。单挑阶段主公几血、内奸几血都必须开打，
    // 不能被下面的 hp<4 / 内残血闸门挡掉（内到后面不出手：主 3 血，内对主恒 4.50，杀/决斗/南蛮全弃）。
    let thirdAlive150 = 0;
    for (const p of game && game.players || []) {
      if (!p || p === nei || p === zhu) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      thirdAlive150++;
    }
    if (thirdAlive150 <= 0) return true; // 只剩主内，才收主
    if (typeof zhu.hp !== "number" || zhu.hp < 4) return false;
    if (typeof nei.hp === "number" && nei.hp <= 1) return false;
    const nb = get.smartNeiBalance(nei) || { bias: 0, rebelAlive: 0 };
    // 反贼已经翻不了身：先把残反清干净，主公留到最后单挑
    if (nb.rebelAlive <= 1) {
      get.smartBump("neiZhuHold");
      return false;
    }
    // 主忠明显占优、主公血线还厚：可以压一压，但目的只是把天平扳回来
    if (nb.bias >= 0.35) return true;
    get.smartBump("neiZhuHold");
    return false;
  }
  smartHelperScore(player) {
    if (lib.smartAI === false || !player || !player.storage) return 0;
    if (!game || !game.zhu || typeof _status === "undefined") {
      return player.storage.smartTraitor && player.storage.smartTraitor.helper || 0;
    }
    get.smartTraitorScore(player);
    const st = player.storage.smartTraitor;
    return st && st.helper || 0;
  }
  /**
   * 把"内奸嫌疑"折算进态度，但按局势分档：反贼占优时内奸是暂时的盟友，要拉正态度；
   * 主忠明显占优时内奸随时跳反，才当敌人；均势时只轻度提防。
   */
  /** 会伤到目标的牌名（用于"主忠绝不内耗"的判断）。 */
  smartZhuDamageNames() {
    if (!get._smartZhuDamageNames) {
      get._smartZhuDamageNames = ["sha", "juedou", "huogong", "jiedao", "nanman", "wanjian", "luanwu", "qizha", "jinglei", "huosha", "leisha"];
    }
    return get._smartZhuDamageNames;
  }
  /** 全体 AOE：目标无法逐个排除，只能靠极低分值压死。 */
  smartZhuAoeNames() {
    if (!get._smartZhuAoeNames) get._smartZhuAoeNames = ["nanman", "wanjian", "luanwu"];
    return get._smartZhuAoeNames;
  }
  /**
   * 2026-12-03：AI 的信息边界。
   * 现实里只有主公身份是公开的，忠臣/反贼/内奸都得靠行为去猜。
   * 返回观察者"确实知道"的目标身份；不知道就返回 null，后面一律按未知处理，不许偷看底牌。
   */
  /**
   * 修67：技能打人的证据表（骁果/强袭/驱虎/反间/离间/烈弓/挑衅/奇袭…）。
   * 这类动作不出牌，useCard 与 damage 都可能为空，靠文本日志解析进来。
   */
  smartRecordSkillHit(src, tgt, name, weight) {
    if (!src || !tgt || src === tgt || !game) return;
    // 修201（用户口径）：放逐是摸牌+翻面控制，不是伤害/资敌行为，永不记入身份方向账本。
    if (name && (String(name).indexOf("fangzhu") >= 0 || String(name).indexOf("放逐") >= 0)) return;
    // 修165（用户口径）：非自己回合对别人造成的伤害不记录为身份行为。
    // 修194b：骁果按设计就是别人结束阶段发动，不能被非自己回合守卫永久拦掉。
    try {
      const own165s = game && game._smartTurnCur;
      const allowOut194 = name === "骁果";
      if (!allowOut194 && own165s && own165s !== get.smartIdKey(src)) {
        get.smartBump("nonTurnDmg165");
        return;
      }
    } catch (e165s) {
    }
    // 4.0.1（用户口径·局外视角）：不再用 src/tgt 的真实隐藏身份判断「主忠互打」并整条跳过。
    // 公开看到的技能打人就按公开行为入账，目标属于哪一侧交给 calcPlaced151 按公开/引擎推定身份判。
    const s67 = src.playerid || src.name, t67 = tgt.playerid || tgt.name;
    const sig67 = s67 + ">" + t67 + "|" + (name || "") + "|" + (game.roundNumber || 0);
    game._smartSkillHitKeys = game._smartSkillHitKeys || {};
    if (game._smartSkillHitKeys[sig67]) return;
    game._smartSkillHitKeys[sig67] = 1;
    const arr67 = game._smartSkillHits || (game._smartSkillHits = []);
    let h194s = 0, ord194s = 0, uc194s = 0;
    try {
      const hist194s = (typeof _status !== "undefined" && _status.globalHistory) || [];
      h194s = hist194s.length;
      const cur194s = h194s > 0 ? hist194s[h194s - 1] : null;
      uc194s = cur194s && cur194s.useCard ? cur194s.useCard.length : 0;
      ord194s = Math.max(0, h194s - 1) * 1000 + Math.min(uc194s, 980) + 0.5 + (arr67.length % 100) * 0.001;
    } catch (e67h) {
    }
    arr67.push({ s: s67, t: t67, n: name, r: game.roundNumber || 0, w: weight || 1.2, h: h194s, uc: uc194s, ord: ord194s });
    if (arr67.length > 300) arr67.splice(0, 100);
    // 修217阶段4（杂项取证入账）：技能打人证据同步写进账本（事发定格，与旧旁路日志同点同值）。
    try {
      get.smartLedgerEntry({
        round: game.roundNumber || 0,
        actor: get.smartIdKey(src),
        target: get.smartIdKey(tgt),
        kind: "skillHit",
        skill: name || "",
        w: weight || 1.2,
        snap: { h: h194s, uc: uc194s, ord: ord194s },
      });
    } catch (x217m1) { }
    game._smartSkillHitRev = (game._smartSkillHitRev || 0) + 1;
    try { get.smartBump("skillHit"); } catch (e) { }
  }
  /**
   * 修122：主公技名字表（zhuSkill: true 的技能，取中文名）。
   * 主公技在设计上只对主公产生收益：别人主动发动 / 响应 / 陪判定＝白送主公好处＝表忠。
   * 修123：制霸（孙策）排除——它是拼点，里面有主自己"接受/拒绝"的两层选择，
   * 简单按"谁发动"定性会误判，且日志里配合者不具名，直接不计。
   */
  smartZhuSkillNames() {
    if (get._smartZhuSkillNames) return get._smartZhuSkillNames;
    const set = {};
    const skip = { zhiba: 1, zhiba_rewrite: 1 };
    try {
      for (const k in lib.skill) {
        const s = lib.skill[k];
        if (!s || !s.zhuSkill) continue;
        if (skip[k]) continue;
        let nm = "";
        try {
          nm = get.translation(k);
        } catch (e) {
          nm = "";
        }
        if (typeof nm === "string" && nm && nm !== k) set[nm.replace(/[〖〗【】]/g, "")] = 1;
      }
    } catch (e) { }
    get._smartZhuSkillNames = set;
    return set;
  }
  smartRecordZhuSkillHelp(p, name, weight) {
    if (!p || !game) return;
    const k = get.smartIdKey(p);
    const sig = k + "|" + name + "|" + (game.roundNumber || 0);
    const keys = game._smartZhuHelpKeys || (game._smartZhuHelpKeys = {});
    if (keys[sig]) return;
    keys[sig] = 1;
    const arr = game._smartZhuHelp || (game._smartZhuHelp = []);
    // 修195：记下发生时的历史轮次与轮内用牌序号，身份状态机才能把“黄天给闪”按真实先后排到出杀之前。
    let hist195 = 0, use195 = 0;
    try {
      const rds195 = _status.globalHistory || [];
      hist195 = rds195.length;
      const last195 = rds195.length ? rds195[rds195.length - 1] : null;
      use195 = last195 && last195.useCard ? last195.useCard.length : 0;
    } catch (e195h) { hist195 = 0; use195 = 0; }
    arr.push({ p: k, n: name, r: game.roundNumber || 0, w: weight || 1, h: hist195, u: use195 });
    if (arr.length > 200) arr.splice(0, 60);
    // 修217阶段4：主公技配合（含黄天给闪、护驾出闪等）同步入账。
    try {
      get.smartLedgerEntry({
        round: game.roundNumber || 0,
        actor: k,
        kind: "zhuHelp",
        skill: name || "",
        w: weight || 1,
        snap: { h: hist195, u: use195 },
      });
    } catch (x217m2) { }
    game._smartZhuHelpRev = (game._smartZhuHelpRev || 0) + 1;
    try { get.smartBump("zhuSkillHelp"); } catch (e) { }
  }
  smartZhuSkillHelpOf(p) {
    if (!p || !game) return 0;
    const k = get.smartIdKey(p);
    let s = 0;
    for (const x of game._smartZhuHelp || []) if (x && x.p === k) s += x.w || 1;
    return s;
  }
  /**
   * 修122：解析一行流水，认出主公技的配合动作。
   *   A 别人主动发动主公技（制霸/黄天这类由同势力角色发起）→ 直接记表忠；
   *   B 主公自己发动（护驾/激将/救援/暴虐/颂威…）→ 把这一行挂起，看紧跟的那一行：
   *     同势力角色打出了闪/杀/桃、或陪着进行 XX 判定 ＝ 配合，记表忠。
   * 注意：引擎不写"拒绝发动"的日志（护驾不出闪、颂威不点头都是静默的），
   * 所以反向的"不配合＝表反"在日志层取证不到，只能拿到正向。
   */
  smartZhuSkillLine(actor, text, round) {
    if (!game || !game.zhu) return;
    const names = get.smartZhuSkillNames();
    if (!names || !Object.keys(names).length) return;
    const plain = String(text || "").replace(/<[^>]+>/g, "").replace(/#[a-z]/g, "").trim();
    if (!plain) return;
    const pend = game._smartZhuPend;
    if (pend) {
      game._smartZhuPend = null;
      // 修194a：黄天给闪的日志常记成主公“从某人获得闪”，不能当成主公自己行动漏掉；补一层给牌者识别。
      if (pend.n === "黄天") {
        const zhuNm194 = (() => {
          try { return get.translation(game.zhu) || game.zhu.name || ""; } catch (e194z) { return ""; }
        })();
        const findGiver194 = (nm) => {
          for (const q194 of (game.players || []).concat(game.dead || [])) {
            if (!q194 || q194 === game.zhu) continue;
            let qnm194 = "";
            try { qnm194 = get.translation(q194) || q194.name || ""; } catch (e194q) { qnm194 = ""; }
            if (qnm194 === nm || q194.name === nm) return q194;
          }
          return null;
        };
        const hm194a = plain.match(/^(.+?)从(.+?)获得了?.*?(闪|闪电)/);
        if (hm194a && (hm194a[1] === zhuNm194 || actor === game.zhu)) {
          const giver194a = findGiver194(hm194a[2]);
          if (giver194a) get.smartRecordZhuSkillHelp(giver194a, "黄天", 1);
        }
        const hm194b = plain.match(/^(.+?)将.*?(闪|闪电).*?交给了(.+?)$/);
        if (hm194b && (hm194b[3] === zhuNm194 || actor === game.zhu)) {
          const giver194b = findGiver194(hm194b[1]);
          if (giver194b) get.smartRecordZhuSkillHelp(giver194b, "黄天", 1);
        }
      }
      if (actor && actor !== game.zhu && round === pend.r) {
        // 按技能要求的配合形式做匹配，避免"主护驾、下一个同势力的人正好在决斗里出杀"被误记成配合。
        const need =
          { 护驾: "shan", 黄天: "shan", 激将: "sha", 救援: "tao", 暴虐: "judge", 颂威: "judge" }[pend.n] || "";
        let okAct = false;
        if (need === "judge") okAct = /^(.+?)进行.*?判定/.test(plain);
        else if (need === "shan") okAct = /^(.+?)打出了闪/.test(plain) || /^(.+?)对.+?使用了闪/.test(plain);
        else if (need === "sha") okAct = /^(.+?)打出了杀/.test(plain) || /^(.+?)对.+?使用了杀/.test(plain);
        else if (need === "tao") okAct = /^(.+?)打出了桃/.test(plain) || /^(.+?)对.+?使用了桃/.test(plain);
        else okAct = /^(.+?)打出了(闪|杀|桃)/.test(plain) || /^(.+?)对.+?使用了(闪|杀|桃)/.test(plain) || /^(.+?)进行.*?判定/.test(plain);
        if (okAct) {
          let sameGroup = false;
          try {
            sameGroup = !!pend.group && actor.group === pend.group;
          } catch (e) {
            sameGroup = false;
          }
          if (sameGroup) get.smartRecordZhuSkillHelp(actor, pend.n, 1);
        }
      }
    }
    const m = plain.match(/^(.+?)(?:对(.+?))?发动了【([^】]+)】/);
    if (!m || !actor) return;
    const nm = m[3].replace(/[〖〗【】]/g, "");
    if (!names[nm]) return;
    if (actor === game.zhu) {
      let group = "";
      try {
        group = game.zhu.group || "";
      } catch (e) {
        group = "";
      }
      game._smartZhuPend = { n: nm, r: round, group: group };
    } else {
      // 别人主动发动主公技：白送主公好处，表忠
      get.smartRecordZhuSkillHelp(actor, nm, 1);
    }
  }
  /** 修67：这个人有没有用技能打过主公（兜底豁免用，和 dirMain 同级）。 */
  smartSkillHitMain(p) {
    if (!p || !game || !game.zhu) return false;
    const k67 = p.playerid || p.name;
    const z67 = game.zhu.playerid || game.zhu.name;
    for (const sh67 of game._smartSkillHits || []) {
      if (sh67 && sh67.s === k67 && sh67.t === z67) return true;
    }
    return false;
  }
  /**
   * 3.0.54：身份定性引擎（取代旧的排行／软队友推断）。
   * 只读全场可见行为，按现行口径（修174 已去掉第七条）：
   *   1 直接对主公的行动：有益＝忠，有害＝反（杀/锦囊/技能都算）；
   *   2 对已经定性的忠/反行动：帮忠＝忠、打忠＝反；打反＝忠、帮反＝反；
   *   3 能打却不打、弃进攻牌也算反向证据（能杀主却弃杀＝忠；有反不锁反而连不明＝反）；
   *   4 两边证据都有＝内奸嫌疑，反复次数最多的那个判内；
   *   5 反全部确认后剩下的是忠和内；反＋内都齐了，剩下的是反；
   *   6 推不出来的保持待定。
   *   修174（用户口径）：第七条「人数超出时按证据排序、溢出的算对面」已去掉，人数超出不再改判。
   */
  smartIdPlan() {
    if (!game || !game.players) return { zhu: 1, zhong: 0, fan: 0, nei: 0, total: 0 };
    if (game._smartIdPlanCache) return game._smartIdPlanCache;
    let n = 0;
    try {
      const ids = new Set();
      for (const p of (game.players || []).concat(game.dead || [])) {
        if (!p) continue;
        ids.add(p.playerid != null ? "p" + p.playerid : "n" + (p.name || "?"));
      }
      n = Math.max(ids.size, game._smartFanMaxN || 0, (game.players || []).length);
    } catch (e) {
      n = (game.players || []).length;
    }
    let list = [];
    try {
      list = get.identityList(n) || [];
    } catch (e) {
      list = [];
    }
    const out = { zhu: 0, zhong: 0, fan: 0, nei: 0, total: n };
    for (const id of list) {
      if (id === "zhu") out.zhu++;
      else if (id === "fan") out.fan++;
      else if (id === "nei") out.nei++;
      else out.zhong++;
    }
    if (!out.zhu) out.zhu = 1;
    game._smartIdPlanCache = out;
    return out;
  }
  smartIdKey(p) {
    return p ? (p.playerid != null ? "p" + p.playerid : "n" + (p.name || "?")) : "?";
  }
  // ===== 修217【事件驱动增量记账 · 账本与事实快照】=====
  // 事实源：damage / useCard / gain / lose 等全局钩子结算当场把公开事实写进 game._smartLedger（事发定格，不记暗牌牌名）；
  // 身份引擎（smartIdEngineBuild）直接按 seq 读账本，并把逐轮扫描结果与旁路日志游标常驻 game._smartIdSnap217（只追加新轮/新日志）；
  // smartHistoryCache 是账本上的逐条折叠器。旧的全量重放 / smartSnap 占位结构已在 6.3c 删除。
  // ===== 4.0.0【移动场上的牌（巧变等）事件驱动落账】=====
  // 用户口径：技能使用者 A 把 B 的装备/手牌移给 C，记作 A 对 C 的友好行为；
  // 移的是判定牌（把延时锦囊移到 C 的判定区），记作 A 对 C 的伤害行为。
  // 原来由 foldRound 的 lose→gain 配对把「获得者 C」当成夺牌者，记成 C 抢了 B（孙坚抢曹操骅骝 → 孙坚被记反）；
  // 现在直接在 moveCard 结算收尾时按真正决策者 A 记一条 moveCard 账目，foldRound 对 moveCard 内部的 lose/gain 不再重复记夺牌。
  smartInitMoveCard400() {
    try {
      if (typeof lib === "undefined" || !lib || !lib.element || !lib.element.content) return false;
      const ct = lib.element.content;
      if (ct._smartMoveCard400Wrapped) return true;
      const orig = ct.moveCard;
      if (typeof orig !== "function") return false;
      ct.moveCard = async function (event, trigger, player) {
        try {
          if (event) event._smartMoveCard400 = { actorKey: get.smartIdKey(player), actor: player };
        } catch (x400f) { }
        const ret = await orig.apply(this, arguments);
        try { get.smartRecordMoveCard400(event, player); } catch (x400r) { }
        return ret;
      };
      ct._smartMoveCard400Wrapped = true;
      return true;
    } catch (e400i) {
      return false;
    }
  }
  smartRecordMoveCard400(event, player) {
    try {
      if (typeof game === "undefined" || !game || !event || !player) return null;
      const res = event.result || {};
      const tg = res.targets;
      const card = res.card;
      if (!tg || tg.length < 2 || !card) return null;
      const src = tg[0], dst = tg[1];
      if (!src || !dst || src === dst) return null;
      // 牌移回自己（C=A）不记「A 对 C 友好」，留给旧夺牌路径按 A 从 B 夺牌记。
      if (dst === player) return null;
      let judge = String(res.position || "") === "j";
      if (!res.position) {
        try {
          const cn = String(card.name || (card.cards && card.cards[0] && card.cards[0].name) || "");
          if (get.type(cn) === "delay" || (lib.card && lib.card[cn] && lib.card[cn].type === "delay")) judge = true;
        } catch (x400t) { }
      }
      const rec = get.smartLedgerEntry({
        round: game.roundNumber || 0,
        ri: typeof get.smartLedgerRi217 === "function" ? get.smartLedgerRi217() : 0,
        actor: get.smartIdKey(player),
        target: get.smartIdKey(dst),
        kind: "moveCard",
        card: judge ? "judge" : "equip",
        snap: { from: get.smartIdKey(src), dst: get.smartIdKey(dst), pos: judge ? "j" : "e", help400: judge ? 0 : 1 },
      });
      if (rec) {
        try { get.smartBump("ledgerMoveCard400"); } catch (x400b) { }
        try { get.smartHistPump217(); } catch (x400p) { }
      }
      return rec;
    } catch (e400s) {
      return null;
    }
  }
  // ===== 4.0.0【缔盟换牌按净得牌方归属落账】=====
  // 用户口径：鲁肃选择让 A、B 交换手牌，谁净拿牌多，就是鲁肃在帮谁；
  // 净得牌的是已定反贼 → 记鲁肃 anti / 帮反；净得牌的是主公或已定忠臣 → 记鲁肃 pro / 帮主；
  // 事发当场按当时身份定格，未定者不记（之后翻牌不回溯）。
  smartInitDimeng400() {
    try {
      if (typeof lib === "undefined" || !lib || !lib.skill || !lib.skill.dimeng) return false;
      const sk = lib.skill.dimeng;
      if (sk._smartDimeng400Wrapped) return true;
      const orig = sk.content;
      if (typeof orig !== "function") return false;
      sk.content = async function (event, trigger, player) {
        let pre = null;
        try {
          pre = ((event && event.targets) || []).map((t) => (t && typeof t.countCards === "function" ? t.countCards("h") : 0));
        } catch (x400dp) { pre = null; }
        const ret = await orig.apply(this, arguments);
        try { get.smartRecordDimeng400(player, event, pre); } catch (x400dr) { }
        return ret;
      };
      sk._smartDimeng400Wrapped = true;
      return true;
    } catch (e400di) {
      return false;
    }
  }
  smartGiveSide400(t) {
    try {
      if (!t) return "?";
      if (t === game.zhu || t.identity === "zhu") return "M";
      const gs = get.smartEvidenceSide(t);
      if (gs === "M") return "M";
      if (gs === "F") return "F";
      let r = null;
      try { r = get.smartIdRoleOf(t); } catch (x400sr) { r = null; }
      if (r === "zhong") return "M";
      if (r === "fan") return "F";
    } catch (x400sg) { }
    return "?";
  }
  smartRecordDimeng400(player, event, pre) {
    try {
      if (typeof game === "undefined" || !game || !player || !event) return null;
      const tg = event.targets || [];
      if (tg.length < 2) return null;
      const t0 = tg[0], t1 = tg[1];
      if (!t0 || !t1 || t0 === t1) return null;
      const a0 = pre && typeof pre[0] === "number" ? pre[0] : t0.countCards("h");
      const b0 = pre && typeof pre[1] === "number" ? pre[1] : t1.countCards("h");
      const a1 = t0.countCards("h"), b1 = t1.countCards("h");
      const d0 = a1 - a0, d1 = b1 - b0;
      let gainer = null, diff = 0;
      if (d0 > 0 && d0 >= d1) { gainer = t0; diff = d0; }
      else if (d1 > 0) { gainer = t1; diff = d1; }
      if (!gainer || diff <= 0 || gainer === player) return null;
      const side = get.smartGiveSide400(gainer);
      const rec = get.smartLedgerEntry({
        round: game.roundNumber || 0,
        ri: typeof get.smartLedgerRi217 === "function" ? get.smartLedgerRi217() : 0,
        actor: get.smartIdKey(player),
        target: get.smartIdKey(gainer),
        kind: "dimeng",
        skill: "dimeng",
        num: diff,
        snap: {
          side: side,
          akey: String(player.playerid != null ? player.playerid : (player.name || "?")),
          gain: get.smartIdKey(gainer),
          n: diff
        }
      });
      if (rec) {
        try { get.smartBump("ledgerDimeng400"); } catch (x400db) { }
        try { get.smartHistPump217(); } catch (x400dp2) { }
      }
      return rec;
    } catch (e400ds) {
      return null;
    }
  }
  // ===== 4.0.0【可选固定受益人技能：不发动反向证据】=====
  // 用户口径：好施等“可以选择发不发动、收益固定给某人”的技能，若当时固定受益人是主忠侧却选择不发动 → 记反（anti/refuseM）；
  // 固定受益人是反侧却不发动 → 记忠（pro/refuseF）。每次不发动记 1 条，事发当场定格（未定/内奸/混合不记、之后翻牌不回溯）。
  // 范围：A 好施家族（haoshi/olhaoshi/zc26_haoshi）+ B 无自损代价候选
  //（mbxuye 蓄业 / potdingpin 定品 / zhuzhou 助纣 / nzry_jianxiang 荐降 / nhhuoqi 活气 / olhongji 鸿济）。
  smartLegacyKey400(p) {
    try {
      return p && p.playerid != null ? String(p.playerid) : (p && p.name ? String(p.name) : "?");
    } catch (e) { return "?"; }
  }
  smartDeclineSide400(list, actor) {
    try {
      if (!Array.isArray(list) || !list.length) return null;
      let side = null;
      for (const t of list) {
        if (!t || t === actor) return null;
        let s = "?";
        try { s = get.smartGiveSide400(t); } catch (e) { s = "?"; }
        if (s !== "M" && s !== "F") return null;
        if (side && side !== s) return null;
        side = s;
      }
      return side;
    } catch (e) { return null; }
  }
  smartDeclineAddPending400(ev, tname, skillId, player, cands) {
    try {
      if (typeof game === "undefined" || !game || !ev || !player) return false;
      const side = get.smartDeclineSide400(cands, player);
      if (!side) return false;
      const arr = game._smartDeclinePending400 || (game._smartDeclinePending400 = []);
      const pk = get.smartIdKey(player);
      for (const it of arr) {
        if (it && it.ev === ev && it.tname === tname && it.skill === skillId && it.pk === pk) {
          it.side = side;
          it.used = false;
          it.round = game.roundNumber || 0;
          it.akey = get.smartLegacyKey400(player);
          it.player = player;
          return true;
        }
      }
      arr.push({
        ev, tname, skill: skillId, pk, player,
        akey: get.smartLegacyKey400(player), side,
        round: game.roundNumber || 0, used: false
      });
      return true;
    } catch (e) { return false; }
  }
  smartDeclineMarkUsed400(skillId, triggerEvent, player) {
    try {
      const arr = game && game._smartDeclinePending400;
      if (!arr || !arr.length) return;
      for (const it of arr) {
        if (!it || it.skill !== skillId || it.player !== player) continue;
        it.used = true;
      }
    } catch (e) { }
  }
  smartRecordDecline400(player, side, skillId, extra) {
    try {
      if (typeof game === "undefined" || !game || !player || (side !== "M" && side !== "F")) return null;
      const ex = extra || {};
      const rec = get.smartLedgerEntry({
        round: typeof ex.round === "number" ? ex.round : (game.roundNumber || 0),
        actor: get.smartIdKey(player),
        kind: "decline",
        skill: skillId || "",
        num: 1,
        snap: Object.assign({
          side, akey: get.smartLegacyKey400(player), skill: skillId || "", n: 1
        }, ex),
      });
      if (rec) {
        try { get.smartHistPump217(); } catch (e) { }
        try { game._smartIdEng = null; } catch (e) { }
        try { get.smartBump(side === "M" ? "declineHelpM400" : "declineHelpF400"); } catch (e) { }
      }
      return rec;
    } catch (e) { return null; }
  }
  smartFinalizeDecline400(ev, tname) {
    try {
      const arr = game && game._smartDeclinePending400;
      if (!arr || !arr.length) return;
      const keep = [];
      for (const it of arr) {
        if (!it) continue;
        if (it.ev !== ev || (tname && it.tname !== tname)) { keep.push(it); continue; }
        if (!it.used) {
          get.smartRecordDecline400(it.player, it.side, it.skill, { round: it.round });
        }
      }
      arr.length = 0;
      for (const it of keep) arr.push(it);
    } catch (e) { }
  }
  smartFinalizeHuoqi400(ev) {
    try {
      if (typeof game === "undefined" || !game || !ev) return;
      let pl = ev.player || null;
      if (!pl) { try { pl = typeof ev.getParent === "function" && ev.getParent().player; } catch (e) { pl = null; } }
      if (!pl && typeof _status !== "undefined") pl = _status.currentPhase || null;
      if (!pl || (typeof pl.isAlive === "function" && !pl.isAlive())) return;
      if (typeof pl.hasSkill === "function" && !pl.hasSkill("nhhuoqi")) return;
      if (ev._smartHuoqiUsed400) return;
      if (typeof pl.hasCards === "function" && !pl.hasCards("he")) return;
      let cands = [];
      try { cands = game.filterPlayer((p) => p && typeof p.isMinHp === "function" && p.isMinHp()); } catch (e) { cands = []; }
      const side = get.smartDeclineSide400(cands, pl);
      if (side) get.smartRecordDecline400(pl, side, "nhhuoqi", { round: game.roundNumber || 0 });
    } catch (e) { }
  }
  smartInitDecline400() {
    try {
      if (typeof lib === "undefined" || !lib || !lib.skill) return false;
      const defs = [];
      const minOthers = (player) => {
        try {
          const ps = game.filterPlayer((p) => p && p !== player);
          if (!ps.length) return null;
          let m = Infinity;
          for (const p of ps) { const c = p.countCards("h"); if (c < m) m = c; }
          return ps.filter((p) => p.countCards("h") === m);
        } catch (e) { return null; }
      };
      const haoshiCands = (event, player) => {
        try {
          const drawN = event && typeof event.num === "number" ? event.num : 2;
          if (player.countCards("h") + 2 + drawN <= 5) return null;
          // haoshi2 的 filterTarget 是 target.isMinHandcard()（含自己）：只有全场手牌最少集合不含自己时才是固定帮别人；
          // 如果自己也在最少集合里（含自己唯一最少），可能把牌交回自己，不算政治证据。
          const arr = game.filterPlayer((p) => !!p);
          if (!arr.length) return null;
          const counts = arr.map((p) => p.countCards("h") + (p === player ? 2 + drawN : 0));
          let mn = Infinity;
          for (const v of counts) if (v < mn) mn = v;
          const mins = [];
          for (let i = 0; i < arr.length; i++) if (counts[i] === mn) mins.push(arr[i]);
          return mins;
        } catch (e) { return null; }
      };
      defs.push({ id: "haoshi", tname: "phaseDrawBegin2", cands: haoshiCands });
      defs.push({
        id: "olhaoshi", tname: "phaseDrawBegin2", cands: (event, player) => {
          try {
            const drawN = event && typeof event.num === "number" ? event.num : 2;
            if (player.countCards("h") + 2 + drawN <= 5) return null;
            // olhaoshi_give 的目标池显式排除自己（target2 != player），只看其他人里的手牌最少者。
            return minOthers(player);
          } catch (e) { return null; }
        }
      });
      defs.push({
        id: "zc26_haoshi", tname: "phaseDrawBegin2", cands: (event, player) => {
          try {
            const drawN = event && typeof event.num === "number" ? event.num : 2;
            const arr = game.filterPlayer((p) => !!p);
            if (!arr.length) return null;
            const nums = arr.map((p) => p.countCards("h") + (p === player ? 2 + drawN : 0));
            let mx = -Infinity, mn = Infinity;
            for (const v of nums) { if (v > mx) mx = v; if (v < mn) mn = v; }
            if (nums.filter((v) => v === mx).length !== 1) return null;
            const mins = [];
            for (let i = 0; i < arr.length; i++) if (nums[i] === mn) mins.push(arr[i]);
            return mins;
          } catch (e) { return null; }
        }
      });
      defs.push({
        id: "mbxuye", tname: "damageEnd", cands: (event, player) => {
          try {
            const tp = event && event.player;
            if (!tp || tp === player) return null;
            if (typeof tp.isAlive === "function" && !tp.isAlive()) return null;
            if (!tp.isMinHandcard()) return null;
            return [tp];
          } catch (e) { return null; }
        }
      });
      defs.push({
        id: "potdingpin", tname: "phaseEnd", cands: (event, player) => {
          try {
            let maxLose = 0, targets = [];
            const ps = game.filterPlayer((p) => !!p);
            for (const t of ps) {
              let lose = 0;
              try {
                lose = t.iterHistory("lose", (evt) => evt.cards2?.length).map((evt) => evt.cards2.length).reduce((s, l) => s + l, 0);
              } catch (e) { lose = 0; }
              if (lose > maxLose) { maxLose = lose; targets = [t]; }
              else if (lose === maxLose) targets.push(t);
            }
            if (maxLose <= 0) return null;
            return targets;
          } catch (e) { return null; }
        }
      });
      defs.push({
        id: "zhuzhou", tname: "damageSource", cands: (event, player) => {
          try {
            const src = event && event.source, vic = event && event.player;
            if (!src || src === player || src === vic) return null;
            if (typeof src.isIn === "function" && !src.isIn()) return null;
            if (typeof vic.isIn === "function" && !vic.isIn()) return null;
            if (!src.isMaxHandcard()) return null;
            if (!vic.countCards("h")) return null;
            return [src];
          } catch (e) { return null; }
        }
      });
      defs.push({
        id: "nzry_jianxiang", tname: "useCardToTargeted", cands: (event, player) => {
          try {
            if (!event || !event.player || event.player === player) return null;
            return game.filterPlayer((p) => p && p.isMinHandcard());
          } catch (e) { return null; }
        }
      });
      defs.push({
        id: "olhongji", tname: "phaseZhunbeiBegin", cands: (event, player) => {
          try {
            const tp = event && event.player;
            if (!tp || tp === player) return null;
            let used = [];
            try {
              used = (typeof player.getStorage === "function" ? player.getStorage("olhongji_used") : ((player.storage && player.storage.olhongji_used) || [])) || [];
            } catch (e) { used = []; }
            const okMin = tp.isMinHandcard() && !used.includes("min");
            const okMax = tp.isMaxHandcard() && !used.includes("max");
            if (okMin || okMax) return [tp];
            return null;
          } catch (e) { return null; }
        }
      });
      for (const cfg of defs) {
        try {
          const sk = lib.skill[cfg.id];
          if (!sk || sk._smartDeclineWrapped400) continue;
          const wrapFn = (fn) => {
            if (typeof fn !== "function") return fn;
            // 必须用 async 包装：普通函数会被 StepCompiler 当成分步函数重编译，闭包里的 fn 在隔离域取不到（ReferenceError: fn is not defined）。
            return async function (event, trigger, player) {
              try { get.smartDeclineMarkUsed400(cfg.id, trigger, player); } catch (e) { }
              const ret = fn.apply(this, arguments);
              return ret && typeof ret.then === "function" ? await ret : ret;
            };
          };
          if (typeof sk.filter === "function") {
            const ofilt = sk.filter;
            sk.filter = function (event, player) {
              let ok = false;
              try { ok = ofilt.apply(this, arguments); } catch (e) { ok = false; }
              if (ok) {
                try {
                  const cs = cfg.cands(event, player);
                  if (cs && cs.length) get.smartDeclineAddPending400(event, cfg.tname, cfg.id, player, cs);
                } catch (e) { }
              }
              return ok;
            };
          }
          // 只在 content 真正开始执行时标记已发动（cost 取消/未选目标不算发动，仍属于没拿到好处）。
          if (typeof sk.content === "function" && cfg.id !== "olhongji") sk.content = wrapFn(sk.content);
          if (cfg.id === "olhongji" && typeof sk.content === "function") {
            // olhongji 是 direct:true，content 一定会进（里面才 chooseBool / chooseControl 决定发不发）；
            // 只有真的新写入 min/max 分支才算发动，取消/点否仍记“不发动”。
            const ohFn = sk.content;
            sk.content = async function (event, trigger, player) {
              const readUsed = () => {
                try {
                  return (typeof player.getStorage === "function" ? player.getStorage("olhongji_used") : ((player.storage && player.storage.olhongji_used) || [])) || [];
                } catch (e) { return []; }
              };
              const before = readUsed().slice();
              const ret = await ohFn.apply(this, arguments);
              try {
                const after = readUsed();
                const added = after.some((x) => (x === "min" || x === "max") && !before.includes(x));
                if (added) get.smartDeclineMarkUsed400("olhongji", trigger, player);
              } catch (e) { }
              return ret;
            };
          }
          sk._smartDeclineWrapped400 = true;
        } catch (e) { }
      }
      try {
        const hq = lib.skill.nhhuoqi;
        if (hq && !hq._smartDeclineWrapped400 && typeof hq.content === "function") {
          const ofn = hq.content;
          hq.content = async function (event, trigger, player) {
            try {
              let ph = null;
              if (event && typeof event.getParent === "function") { try { ph = event.getParent("phaseUse"); } catch (e) { } }
              if (!ph && event && event.name === "phaseUse") ph = event;
              if (!ph && trigger && typeof trigger.getParent === "function") { try { ph = trigger.getParent("phaseUse"); } catch (e) { } }
              if (ph) ph._smartHuoqiUsed400 = true;
            } catch (e) { }
            const ret = ofn.apply(this, arguments);
            return ret && typeof ret.then === "function" ? await ret : ret;
          };
          hq._smartDeclineWrapped400 = true;
        }
      } catch (e) { }
      try {
        if (lib.element && lib.element.GameEvent && lib.element.GameEvent.prototype) {
          const proto = lib.element.GameEvent.prototype;
          if (!proto._smartDeclineTriggerWrapped400 && typeof proto.trigger === "function") {
            const origTrigger = proto.trigger;
            const MON400 = {
              phaseDrawBegin2: 1, damageEnd: 1, phaseEnd: 1, damageSource: 1,
              useCardToTargeted: 1, phaseZhunbeiBegin: 1, phaseUseEnd: 1
            };
            proto.trigger = function (name) {
              const ev = this;
              if (!Object.prototype.hasOwnProperty.call(MON400, name)) return origTrigger.apply(this, arguments);
              const ret = origTrigger.apply(this, arguments);
              const fin = () => {
                try { get.smartFinalizeDecline400(ev, name); } catch (e) { }
                try { if (name === "phaseUseEnd") get.smartFinalizeHuoqi400(ev); } catch (e) { }
              };
              if (ret && typeof ret.then === "function") {
                return ret.then((v) => { fin(); return v; });
              }
              fin();
              return ret;
            };
            proto._smartDeclineTriggerWrapped400 = true;
          }
        }
      } catch (e) { }
      return true;
    } catch (e) { return false; }
  }
  /**
   * 结构化行为账目（不可变流水，事发当场定格）。
   * @property {number} seq   单调递增序号
   * @property {number} round 事发真实轮次（绝不读结算时的 game.roundNumber，修215 教训）
   * @property {string} actor 行为人键（smartIdKey，pN/nN）
   * @property {string} [target] 承受人键（无目标省略）
   * @property {string} kind  行为种类：harm/help/harmCtrl/tao/theft/give/discard/tieLock/tieUnlock…
   * @property {string} [card]   牌名
   * @property {string} [skill]  技能名
   * @property {number} [w]      证据权重
   * @property {Object} [snap]   事发公开快照（当时身份/可达目标/ez·et 刻度，定格不回溯）
   */
  smartLedgerEntry(entry) {
    if (!entry || typeof entry !== "object") return null;
    if (typeof game === "undefined" || !game) return null;
    if (!entry.actor) return null;
    // 新一局检测：回合数回退说明上一局已结束、新局已开始，清空旧账本（账本只在单局内有意义）。
    try {
      const rn = typeof entry.round === "number" ? entry.round : (game.roundNumber || 0);
      if (typeof game._smartLedgerLastRound === "number" && rn < game._smartLedgerLastRound) {
        game._smartLedger = [];
        game._smartLedgerSeq = 0;
        game._smartIdInferred401 = null;
        game._smartCurrentNei201 = null;
        game._smartDeclinePending400 = [];
      }
      game._smartLedgerLastRound = rn;
    } catch (x217r) { }
    const seq = (game._smartLedgerSeq || 0) + 1;
    const rec = {
      seq,
      round: typeof entry.round === "number" ? entry.round : (game.roundNumber || 0),
      actor: String(entry.actor),
      kind: String(entry.kind || "?"),
    };
    if (entry.target) rec.target = String(entry.target);
    // 修217阶段2：useCard 账目是"一对多"，targets 存全部目标键（含自己，如桃/装备）；
    // 读取端自己按需过滤 t===actor。
    if (Array.isArray(entry.targets)) rec.targets = entry.targets.map((t) => String(t));
    // 修217阶段3：gain 账目的来源键列表（牌从谁那里来；空=牌堆/公共区/自己区域）。
    if (Array.isArray(entry.from)) rec.from = entry.from.map((t) => String(t));
    if (entry.card) rec.card = String(entry.card);
    if (entry.skill) rec.skill = String(entry.skill);
    if (typeof entry.num === "number") rec.num = entry.num;
    if (typeof entry.w === "number") rec.w = entry.w;
    if (entry.snap && typeof entry.snap === "object") rec.snap = entry.snap;
    // 修217阶段5：记下事发当下所处的“轮记录”下标（_status.globalHistory 的下标）。
    // 身份引擎旧重放是按 globalHistory[i] 的 i 排 ord 的（ri*1000+…），账本要顶替它当事实源，
    // 就必须带着同一个 i 走，不能拿 game.roundNumber 代替（两者不是一回事）。
    if (typeof entry.ri === "number" && entry.ri >= 0) rec.ri = entry.ri;
    // 修217阶段5：把引擎事件对象挂到账目上（不可枚举，不进 JSON、不污染控制台打印），
    // 供“账本按轮视图”原样还原 useCard 事件序列——引用一致，下游的 snapByEvt165 / liuliEvt165
    // 这些按事件对象做键的快照表才能照旧命中。
    if (entry.ev && typeof entry.ev === "object") {
      try { Object.defineProperty(rec, "_ev", { value: entry.ev, enumerable: false, configurable: true }); } catch (x217ev) { }
    }
    game._smartLedgerSeq = seq;
    const L = game._smartLedger || (game._smartLedger = []);
    L.push(rec);
    // 修217阶段5.2：账本从 4 类事实扩到 10+ 类（每次出牌还多一条 useSnap），单局条数比原来多一倍多，
    // 上限从 4000 提到 12000，避免长局跑到中后段把最早的轮裁掉（裁掉会让“账本按轮视图”校验失败、整体回退）。
    if (L.length > 12000) L.splice(0, L.length - 12000);
    return rec;
  }
  smartLedgerClear() {
    if (typeof game === "undefined" || !game) return;
    game._smartLedger = [];
    game._smartLedgerSeq = 0;
    game._smartIdSnap217 = null;
    game._smartIdEng = null;
    game._smartIdInferred401 = null;
    game._smartCurrentNei201 = null;
    game._smartDeclinePending400 = [];
  }
  // ===== 修217【阶段1 · damageEnd 对拍审计】=====
  // 只读：把账本里的 damage 事实，和真实伤害源（player.actionHistory[].damage，经
  // smartDmgByRound145 归并）逐条对拍。注意：旧 smartHistoryCache 读的 round.damage 是
  // 引擎回合记录里根本不存在的键（恒空），所以对拍基线必须用 actionHistory，不是 round.damage。
  smartLedgerAudit217() {
    if (typeof game === "undefined" || !game) return null;
    const L = game._smartLedger || [];
    const dmg = L.filter((e) => e && e.kind === "damage" && (typeof e.num !== "number" || e.num > 0));
    // 真实伤害源：受击方 actionHistory[].damage，按 (source, player, num) 归并。
    let real = [];
    let oldDead = 0;
    try {
      const d145 = get.smartDmgByRound145 ? get.smartDmgByRound145() : null;
      const byRound = (d145 && d145.byRound) || {};
      for (const ri in byRound) {
        const arr = byRound[ri] || [];
        for (const evt of arr) {
          if (!evt || !evt.source || !evt.player || evt.source === evt.player) continue;
          const n145 = typeof evt.num === "number" ? evt.num : 1;
          if (n145 <= 0) continue;
          real.push({ actor: get.smartIdKey(evt.source), target: get.smartIdKey(evt.player), num: n145 });
        }
      }
    } catch (e217a) { real = []; }
    try {
      const rounds = _status.globalHistory || [];
      for (const r of rounds) if (r && r.damage) oldDead += r.damage.length;
    } catch (e217b) { oldDead = 0; }
    const agg = (arr) => {
      const m = {};
      for (const e of arr) {
        const k = e.actor + ">" + e.target;
        m[k] = (m[k] || 0) + (typeof e.num === "number" ? e.num : 1);
      }
      return m;
    };
    const la = agg(dmg), ra = agg(real);
    const keys = {};
    for (const k in la) keys[k] = 1;
    for (const k in ra) keys[k] = 1;
    let matched = 0, missing = 0, extra = 0;
    const diff = [];
    for (const k in keys) {
      const a = la[k] || 0, b = ra[k] || 0;
      if (a === b) { matched++; continue; }
      if (a < b) missing++;
      if (a > b) extra++;
      diff.push({ pair: k, ledger: a, real: b });
    }
    const out = {
      ledgerDamage: dmg.length,
      realDamage: real.length,
      oldRoundDamage: oldDead,
      matched, missing, extra,
      diff: diff.slice(0, 30),
      verdict: (missing === 0 && extra === 0) ? "MATCH" : "DIFF"
    };
    game._smartLedgerAudit217 = out;
    return out;
  }
  // ===== 修217【阶段1 · damageEnd 伤害记账】=====
  // 通过 game.globalEventHandlers 订阅 damage 事件的收尾钩子（state==="end"），当场把
  // “谁伤了谁几点”写成结构化账目。事发轮次直接用事件发生当下的 game.roundNumber（不是
  // 重放当下，天然无时间漂移）；目标公开身份在事发瞬间定格（事后翻牌不回溯）。
  // 幂等：以 fn._hookedOn === gh 判定是否已挂到当前 globalEventHandlers 实例，换局重建也安全。
  smartInitLedger217() {
    try {
      const gh = game && game.globalEventHandlers;
      if (!gh || typeof gh.pushHandler !== "function") return;
      // 每个钩子各自判重（不能共用一个提前 return：阶段2加 useCard 后，若 damage 已挂上
      // 就直接 return，useCard 会永远挂不上；新增钩子时照这个模板逐个 if）。
      const fnD = get.smartDamageLedger217;
      if (typeof fnD === "function" && fnD._hookedOn !== gh) {
        gh.pushHandler("damage", fnD);
        fnD._hookedOn = gh;
      }
      const fnU = get.smartUseCardLedger217;
      if (typeof fnU === "function" && fnU._hookedOn !== gh) {
        gh.pushHandler("useCard", fnU);
        fnU._hookedOn = gh;
      }
      const fnG = get.smartGainLedger217;
      if (typeof fnG === "function" && fnG._hookedOn !== gh) {
        gh.pushHandler("gain", fnG);
        fnG._hookedOn = gh;
      }
      const fnL = get.smartLoseLedger217;
      if (typeof fnL === "function" && fnL._hookedOn !== gh) {
        gh.pushHandler("lose", fnL);
        fnL._hookedOn = gh;
      }
    } catch (e217i) { }
  }
  // 修217阶段3：顺着事件父链找"是哪张牌/哪个技能在动牌"。与旧 smartHistoryCache 的
  // moveSkill 口径完全一致（同样跳过 lose/loseAsync/gain/gainMultiple，只看 lib.skill 里有的名字）。
  smartLedgerSkillOf217(ev) {
    try {
      let cur = ev, guard = 0;
      while (cur && guard++ < 14) {
        const nm = cur.name;
        if (nm && nm !== "lose" && nm !== "loseAsync" && nm !== "gain" && nm !== "gainMultiple" && lib.skill && lib.skill[nm]) return String(nm);
        cur = typeof cur.getParent === "function" ? cur.getParent() : null;
      }
    } catch (e217sk) { }
    return "";
  }
  // 4.0.9：顺着 gain/lose 的父事件链找到指定技能的发动者（技能事件上的 player 是技能拥有者，
  // 而 gain 事件自己的 player 是摸牌受益者，两者不能混用）。
  smartLedgerSkillActor217(ev, re) {
    try {
      let cur = ev, guard = 0;
      while (cur && guard++ < 18) {
        const nm = String(cur.name || "");
        if (nm && re.test(nm) && cur.player && typeof cur.player !== "string") return cur.player;
        cur = typeof cur.getParent === "function" ? cur.getParent() : null;
      }
    } catch (xKZA409) { }
    return null;
  }
  // 4.0.7（用户口径）：事发当场用公开信息判断“目标张角当前明知道没闪”（空手，或手牌已全部公开且没有闪）。
  // 结果钉在 useCard 事件上冻结，之后手牌变化不回溯；只有公开明牌/空手，不读取隐藏手牌。
  smartStampNoShan404(event) {
    try {
      if (!event || !event.targets) return;
      const arr = event._smartNoShan404 || (event._smartNoShan404 = []);
      for (const t of event.targets) {
        if (!t || arr.indexOf(t) >= 0) continue;
        const nmz = String(t.name || "").toLowerCase();
        const trz = String(get.translation(t) || "");
        if (nmz.indexOf("zhangjiao") < 0 && trz.indexOf("张角") < 0) continue;
        let hc = 0;
        try { hc = t.countCards("h"); } catch (eNS404c) { hc = 1; }
        if (hc <= 0) { arr.push(t); continue; }
        let known = [];
        try { known = get.smartKnownCards(t, null) || []; } catch (eNS404k) { known = []; }
        if (known.length < hc) continue;
        let hasShan = false;
        for (const c of known) {
          if (!c) continue;
          const cn = String(c.name || "");
          const ct = String(get.translation(c) || "");
          if (cn === "shan" || cn === "闪" || ct === "闪") { hasShan = true; break; }
        }
        if (!hasShan) arr.push(t);
      }
    } catch (eNS404) { }
  }
  // ===== 修217【阶段2 · useCard 使用牌记账】=====
  // useCard 事件和 damage 一样是"多段内容"（content 是步骤数组，每步 beforeExecute/afterExecute
  // 各调一次 onUseCard），所以同样用事件对象打标去重：第一次调用落账，后续步骤直接跳过。
  // 第一次调用发生在 step0 的 beforeExecute —— 此时 event.card / event.targets / event.skill
  // 均已定稿（牌用出去之前就定了），而 step0 的 push 进 globalHistory 还没发生，正好事发定格。
  // 记的是"谁对谁用了什么牌"这个事实本身；牌有没有被无懈、目标有没有闪掉，是后续账目的事。
  smartUseCardLedger217(event, option) {
    try {
      if (!event || typeof game === "undefined" || !game) return;
      if (event._smartLedger217Use) {
        // 修217阶段5.3勘误：流离/替身等技能会在宣告之后改目标（如大乔把杀流离给别人）。
        // 引擎事件对象上的 targets 才是实际结算目标，旧重放读的也是它（它跟着事件对象一起变）。
        // 所以在事件后续步骤里刷新账目的 targets；最初宣告的目标另存 snap.origTargets，标 snap.retarget=1。
        try {
          if (event.targets) {
            const tk2 = [];
            for (const t of event.targets) if (t) tk2.push(get.smartIdKey(t));
            const old = event._smartLedger217Use.targets || [];
            if (tk2.join(",") !== old.join(",")) {
              if (event._smartLedger217Use.snap && !event._smartLedger217Use.snap.origTargets) {
                event._smartLedger217Use.snap.origTargets = old.slice();
              }
              event._smartLedger217Use.targets = tk2;
              if (event._smartLedger217Use.snap) event._smartLedger217Use.snap.retarget = 1;
              get.smartStampNoShan404(event);
            }
          }
        } catch (x217ur) { }
        // useCard 结算完成（事件 finished）时定格：此时 targets 已是最终结算目标（流离等改目标已生效）。
        try { if (event.finished) get.smartHistPump217(); } catch (x217up) { }
        return; // 每个 useCard 事件只记一次
      }
      const src = event.player;
      if (!src) return;
      let cname = "";
      let virtual = false;
      try {
        const c = event.card;
        if (c && c.name) cname = String(c.name);
        const cs = c && c.cards;
        virtual = !cs || !cs.length; // 无实体牌=虚拟牌（离间/驱虎/技能转化），同旧缓存口径
      } catch (x217uc) { cname = ""; }
      if (!cname) return;
      const tkeys = [];
      try {
        for (const t of event.targets || []) {
          if (t) tkeys.push(get.smartIdKey(t));
        }
      } catch (x217ut) { }
      try { get.smartStampNoShan404(event); } catch (eNS404u) { }
      const rec = get.smartLedgerEntry({
        round: game.roundNumber || 0,
        ri: get.smartLedgerRi217(),
        actor: get.smartIdKey(src),
        kind: "useCard",
        card: cname,
        targets: tkeys,
        ev: event,
        snap: { virtual: virtual ? 1 : 0, skill: event.skill ? String(event.skill) : "" },
      });
      if (rec) {
        event._smartLedger217Use = rec;
        try { get.smartBump("ledgerUseCard217"); } catch (x217ub) { }
      }
    } catch (e217u) { }
  }
  // 阶段2 对拍审计（只读）：账本 useCard 账目 vs 引擎真实记录 _status.globalHistory[i].useCard
  // （引擎在 useCard step0 里把同一个事件对象 push 进去，是权威基线）。
  // 比对口径：actor|card|targets(排序)|virtual 组成签名做多重集比对，忽略轮次（roundNumber
  // 与 globalHistory 下标的偏移关系另行核对，先保证签名逐条对齐）。
  smartLedgerAuditUse217() {
    if (typeof game === "undefined" || !game) return null;
    const L = game._smartLedger || [];
    const uses = L.filter((e) => e && e.kind === "useCard");
    const sigOf = (e) => {
      const ts = (e.targets || []).slice().sort().join(",");
      const v = (e.snap && e.snap.virtual) ? 1 : 0;
      return e.actor + "|" + e.card + "|" + ts + "|" + v;
    };
    const real = [];
    try {
      for (const r of (_status.globalHistory || [])) {
        for (const evt of ((r && r.useCard) || [])) {
          if (!evt || !evt.player || !evt.card || !evt.card.name) continue;
          const tks = [];
          for (const t of evt.targets || []) if (t) tks.push(get.smartIdKey(t));
          const cs = evt.card.cards;
          real.push({
            actor: get.smartIdKey(evt.player),
            card: String(evt.card.name),
            targets: tks,
            snap: { virtual: (!cs || !cs.length) ? 1 : 0 },
          });
        }
      }
    } catch (e217au) { }
    const lm = {}, rm = {};
    for (const e of uses) { const s = sigOf(e); lm[s] = (lm[s] || 0) + 1; }
    for (const e of real) { const s = sigOf(e); rm[s] = (rm[s] || 0) + 1; }
    const keys = {};
    for (const k in lm) keys[k] = 1;
    for (const k in rm) keys[k] = 1;
    let matched = 0, missing = 0, extra = 0;
    const diff = [];
    for (const k in keys) {
      const a = lm[k] || 0, b = rm[k] || 0;
      if (a === b) { matched++; continue; }
      if (a < b) missing++;
      if (a > b) extra++;
      diff.push({ sig: k, ledger: a, real: b });
    }
    const out = {
      ledgerUse: uses.length,
      realUse: real.length,
      matched, missing, extra,
      diff: diff.slice(0, 30),
      verdict: (missing === 0 && extra === 0) ? "MATCH" : "DIFF"
    };
    game._smartLedgerAuditUse217 = out;
    return out;
  }
  // ===== 修217【阶段3 · gain/lose 动牌记账】=====
  // gain / lose 的 content 同样是步骤数组，onGain/onLose 每步各被调两次；用事件对象打标：
  // 第一次 state==="end"（step0 收尾）落账——此时 gain 的 losing_map 已建好（牌从谁来的
  // 一目了然），之后的步骤只刷新 num（step1 会拆复合牌、剔除被销毁的牌，张数会变）。
  // 只记"谁拿了几张、从谁来、经由什么技能"，不记牌名：顺手牵羊/突袭拿到的暗牌只有当事人
  // 看得见，进账本等于把暗牌信息喂给身份判断，越了公开信息边界。
  smartGainLedger217(event, option) {
    try {
      if (!event || !option || option.state !== "end") return;
      if (typeof game === "undefined" || !game) return;
      const rec0 = event._smartLedger217Gain;
      if (rec0) {
        try {
          if (event.cards && typeof event.cards.length === "number") rec0.num = event.cards.length;
          // 修217勘误：后续步骤把事件取消（天香等“防止/转移”），这笔记账作废（num 归 0）。
          if (event._cancelled || (event.finished && !(event.cards && event.cards.length))) rec0.num = 0;
        } catch (x217gn) { }
        return;
      }
      // 修217勘误：数组步骤编译器在步体调用 event.finish()/cancel() 之后仍会调 afterExecute，
      // 这类“第一步就被结束”的 gain（如天香的无效给牌）牌根本没到手，不能落账。
      if (event.finished || event._cancelled) return;
      const gainer = event.player;
      if (!gainer) return;
      let num = 0;
      try { num = event.cards && typeof event.cards.length === "number" ? event.cards.length : 0; } catch (x217gl) { }
      if (num <= 0) return;
      const from = [];
      const fromPlayers = [];
      try {
        const lm = event.losing_map;
        if (lm) {
          for (const id in lm) {
            const op = (game.playerMap && game.playerMap[id]) || null;
            if (op) fromPlayers.push(op);
            from.push(op ? get.smartIdKey(op) : ("p" + id));
          }
        }
      } catch (x217gf) { }
      const sk = get.smartLedgerSkillOf217(event);
      // 4.0.5（用户口径）：给张角主公送“闪”要算忠向行为（help 指向主公 → pro）。
      // 黄天/好施/遗计/节命/仁德等已有送牌帮主证据的通道不重复记；顺手/巧变等夺取牌不算送闪。
      try {
        const gz404 = game.zhu;
        if (gz404 && gainer === gz404) {
          const nmz404 = String(gz404.name || "").toLowerCase();
          const trz404 = String(get.translation(gz404) || "");
          const isZj404 = nmz404.indexOf("zhangjiao") >= 0 || trz404.indexOf("张角") >= 0;
          if (isZj404) {
            const cards404 = event.cards || [];
            let hasShan404 = false;
            for (const c404 of cards404) {
              if (!c404) continue;
              const cn404 = String(c404.name || "");
              const ct404 = String(get.translation(c404) || "");
              if (cn404 === "shan" || cn404 === "闪" || ct404 === "闪") { hasShan404 = true; break; }
            }
            const skn404 = String(sk || "");
            const already404 = /huangtian|haoshi|yiji|jieming|rende/i.test(skn404);
            const taking404 = /shunshou|guohe|qiaobian|tuxi|fankui|jieying|jixi|qianxi|fanjian|wugu|taoyuan/i.test(skn404);
            if (hasShan404 && !already404 && !taking404) {
              for (const gp404 of fromPlayers) {
                if (!gp404 || gp404 === gainer) continue;
                get.smartRecordZhuSkillHelp(gp404, "给闪", 1);
                // 同步记入 pro/helpM 累加器，保证身份引擎后续按 pro/anti 取大时也认这条忠向行为。
                try {
                  const pk404 = gp404.playerid || gp404.name || "?";
                  (game._smartMarks = game._smartMarks || []).push({ key: pk404, kind: "pro", w: 2.0 });
                  (game._smartHelpMain = game._smartHelpMain || []).push({ key: pk404, n: 1, round: game.roundNumber || 0 });
                  game._smartMarkRev = (game._smartMarkRev || 0) + 1;
                } catch (xZs404b) { }
              }
            }
          }
        }
      } catch (xZs404) { }
      const rec = get.smartLedgerEntry({
        round: game.roundNumber || 0,
        actor: get.smartIdKey(gainer),
        kind: "gain",
        num,
        from,
        skill: sk || void 0,
        snap: { visible: event.visible ? 1 : 0 },
      });
      if (rec) {
        event._smartLedger217Gain = rec;
        try { get.smartBump("ledgerGain217"); } catch (x217gb) { }
        // 4.0.9（用户口径）：【溃诛】选择摸牌分支实际摸到牌后，按受益者记一条身份 help 行为。
        // 只认真正落到手的 gain（伤害分支不产生 help），自己摸牌不记，未定目标不记方向。
        try {
          if (num > 0) {
            const kzActor409 = get.smartLedgerSkillActor217(event, /nzry_kuizhu|kuizhu/i);
            if (kzActor409 && kzActor409 !== gainer) get.smartRecordKuizhuHelp409(kzActor409, gainer);
          }
        } catch (xKZ409) { }
      }
    } catch (e217g) { }
  }
  smartLoseLedger217(event, option) {
    try {
      if (!event || !option || option.state !== "end") return;
      if (typeof game === "undefined" || !game) return;
      const rec0 = event._smartLedger217Lose;
      if (rec0) {
        try {
          if (event.cards && typeof event.cards.length === "number") rec0.num = event.cards.length;
        } catch (x217ln) { }
        try { get.smartHistPump217(); } catch (x217lp0) { }
        return;
      }
      const loser = event.player;
      if (!loser) return;
      let num = 0;
      try { num = event.cards && typeof event.cards.length === "number" ? event.cards.length : 0; } catch (x217ll) { }
      if (num <= 0) return;
      const sk = get.smartLedgerSkillOf217(event);
      const rec = get.smartLedgerEntry({
        round: game.roundNumber || 0,
        ri: get.smartLedgerRi217(),
        actor: get.smartIdKey(loser),
        kind: "lose",
        num,
        skill: sk || void 0,
        ev: event,
        snap: { type: String(event.type || ""), visible: event.visible ? 1 : 0 },
      });
      if (rec) {
        event._smartLedger217Lose = rec;
        try { get.smartBump("ledgerLose217"); } catch (x217lb) { }
        // 结算收尾即定格：lose 落账后立刻并入常驻累加器，不等整轮结束、不等下次读缓存。
        try { get.smartHistPump217(); } catch (x217lp) { }
      }
    } catch (e217l) { }
  }
  // 阶段3 对拍审计（只读）：
  // gain 的权威基线 = 所有玩家 actionHistory[i].gain（引擎在 gain step1 把同一个事件对象 push 进去）；
  // lose 的权威基线 = _status.globalHistory[i].cardMove 里 name==="lose" 的事件。
  // 签名：actor|num|from(排序)|skill —— 不带轮次，理由同 useCard 审计。
  smartLedgerAuditGain217() {
    if (typeof game === "undefined" || !game) return null;
    const L = game._smartLedger || [];
    // 修217勘误：gains 只认真实到手的（num>0）；被后续步骤取消/清空的记为 0，与引擎 actionHistory 口径一致。
    const gains = L.filter((e) => e && e.kind === "gain" && (typeof e.num !== "number" || e.num > 0));
    const fromKeys = (lm) => {
      const a = [];
      try {
        for (const id in (lm || {})) {
          const op = (game.playerMap && game.playerMap[id]) || null;
          a.push(op ? get.smartIdKey(op) : ("p" + id));
        }
      } catch (x217af) { }
      return a.sort().join(",");
    };
    const sigL = (e) => e.actor + "|" + (e.num || 0) + "|" + (e.from || []).slice().sort().join(",") + "|" + (e.skill || "");
    const lm = {};
    for (const e of gains) { const s = sigL(e); lm[s] = (lm[s] || 0) + 1; }
    const rm = {};
    let realN = 0;
    try {
      const all = (game.players || []).concat(game.dead || []);
      for (const p of all) {
        if (!p) continue;
        for (const ah of p.actionHistory || []) {
          for (const evt of (ah && ah.gain) || []) {
            if (!evt || !evt.player) continue;
            const n = evt.cards && typeof evt.cards.length === "number" ? evt.cards.length : 0;
            if (n <= 0) continue;
            const s = get.smartIdKey(evt.player) + "|" + n + "|" + fromKeys(evt.losing_map) + "|" + (get.smartLedgerSkillOf217(evt) || "");
            rm[s] = (rm[s] || 0) + 1;
            realN++;
          }
        }
      }
    } catch (e217ag) { }
    return get.smartLedgerAuditCmp217(lm, rm, gains.length, realN, "gain");
  }
  smartLedgerAuditLose217() {
    if (typeof game === "undefined" || !game) return null;
    const L = game._smartLedger || [];
    const loses = L.filter((e) => e && e.kind === "lose");
    const sigL = (e) => e.actor + "|" + (e.num || 0) + "|" + ((e.snap && e.snap.type) || "") + "|" + (e.skill || "");
    const lm = {};
    for (const e of loses) { const s = sigL(e); lm[s] = (lm[s] || 0) + 1; }
    const rm = {};
    let realN = 0;
    try {
      for (const r of (_status.globalHistory || [])) {
        for (const mv of ((r && r.cardMove) || [])) {
          if (!mv || mv.name !== "lose" || !mv.player) continue;
          const n = mv.cards && typeof mv.cards.length === "number" ? mv.cards.length : 0;
          if (n <= 0) continue;
          const s = get.smartIdKey(mv.player) + "|" + n + "|" + String(mv.type || "") + "|" + (get.smartLedgerSkillOf217(mv) || "");
          rm[s] = (rm[s] || 0) + 1;
          realN++;
        }
      }
    } catch (e217al) { }
    return get.smartLedgerAuditCmp217(lm, rm, loses.length, realN, "lose");
  }
  // 多重集比对公共件（阶段3起 gain/lose 共用，只读）。
  smartLedgerAuditCmp217(lm, rm, ledgerN, realN, tag) {
    const keys = {};
    for (const k in lm) keys[k] = 1;
    for (const k in rm) keys[k] = 1;
    let matched = 0, missing = 0, extra = 0;
    const diff = [];
    for (const k in keys) {
      const a = lm[k] || 0, b = rm[k] || 0;
      if (a === b) { matched++; continue; }
      if (a < b) missing++;
      if (a > b) extra++;
      diff.push({ sig: k, ledger: a, real: b });
    }
    const out = {
      ledger: ledgerN,
      real: realN,
      matched, missing, extra,
      diff: diff.slice(0, 30),
      verdict: (missing === 0 && extra === 0) ? "MATCH" : "DIFF"
    };
    try { game["_smartLedgerAudit" + tag + "217"] = out; } catch (x217c) { }
    return out;
  }
  // 阶段5.3 对拍审计（只读）：四类“回合/连环/流离”旁路双写进账本，口径同阶段4——逐类比条数。
  // turnStart/quotaSnap 旧数据是按 h 建键的对象（同 h 覆盖不增条），账本对应记“唯一 h 条数”。
  // liuli/link 旧数组各 >600 会 shift 裁剪，触发裁剪后旧数组比账本少属预期。
  smartLedgerAuditFlow217() {
    if (typeof game === "undefined" || !game) return null;
    const L = game._smartLedger || [];
    const cnt = (k) => L.filter((e) => e && e.kind === k).length;
    const uniq = (k) => {
      const s = {};
      for (const e of L) { if (e && e.kind === k && e.snap && typeof e.snap.h === "number") s[e.snap.h] = 1; }
      return Object.keys(s).length;
    };
    const rows = {
      turnStart: [cnt("turnStart"), Object.keys(game._smartTurnLog || {}).length],
      quotaSnap: [cnt("quotaSnap"), Object.keys(game._smartTurnQuotaSnap || {}).length],
      liuli: [cnt("liuli"), (game._smartLiuliLog || []).length],
      link: [cnt("link"), (game._smartLinkLog || []).length],
    };
    const diff = [];
    for (const k in rows) {
      if (rows[k][0] !== rows[k][1]) diff.push({ cat: k, ledger: rows[k][0], legacy: rows[k][1] });
    }
    const out = { rows, diff, turnUniq: uniq("turnStart"), quotaUniq: uniq("quotaSnap"), verdict: diff.length ? "DIFF" : "MATCH" };
    game._smartLedgerAuditFlow217 = out;
    return out;
  }
  // 阶段5.2 对拍审计（只读）：三类“快照/旁路日志”是同一写点双写（旧数组 + 新账本），
  // 对拍口径同阶段4：逐类比条数。旧数组各有上限裁剪（useSnap>1200 shift、dmgLog>600 shift、
  // 每人 discDir>30 shift），触发裁剪后旧数组比账本少属预期。
  smartLedgerAuditSnap217() {
    if (typeof game === "undefined" || !game) return null;
    const L = game._smartLedger || [];
    const cnt = (k) => L.filter((e) => e && e.kind === k).length;
    let discN = 0;
    for (const p of (game.players || []).concat(game.dead || [])) {
      if (p && p.storage && p.storage.smartDiscDir) discN += p.storage.smartDiscDir.length;
    }
    const rows = {
      useSnap: [cnt("useSnap"), (game._smartUseSnap || []).length],
      dmgLog: [cnt("dmgLog"), (game._smartDmgLog194 || []).length],
      discard: [cnt("discard"), discN],
    };
    const diff = [];
    for (const k in rows) {
      if (rows[k][0] !== rows[k][1]) diff.push({ cat: k, ledger: rows[k][0], legacy: rows[k][1] });
    }
    const out = { rows, diff, verdict: diff.length ? "DIFF" : "MATCH" };
    game._smartLedgerAuditSnap217 = out;
    return out;
  }
  // ===== 修217【阶段5 · 账本当事实源：按轮视图】=====
  // 事发当下所处轮记录的下标：引擎的 _status.globalHistory 每进入一轮顶层事件就 push 一条，
  // 当前轮就是最后一条。落账时把它存进账目，账本才能顶替 globalHistory 被身份引擎读取。
  smartLedgerRi217() {
    try { return (_status.globalHistory || []).length - 1; } catch (x217ri) { return -1; }
  }
  // 用账本的 useCard 条目重建「_status.globalHistory 形状」的按轮视图：
  //   rounds[i].useCard = [与引擎记录同一批事件对象，同序]；_smartRoundNo 原样抄自引擎轮记录。
  // 关键约束：damage 必须留空数组——引擎的轮记录压根没有 damage 键（旧重放的 damage 分支恒空），
  // 这里若把账本的 damage 塞进去会让身份引擎突然“看见”以前看不见的伤害行为，口径就变了。
  // 覆盖校验：逐轮、逐对象与引擎记录比对（长度 + 引用），任意一处对不上整体返回 null，
  // 调用方直接回退到 globalHistory —— 有账本用账本，账本不完整就照旧，绝不半吊子混用。
  smartLedgerRounds217() {
    if (typeof game === "undefined" || !game) return null;
    let gh = [];
    try { gh = _status.globalHistory || []; } catch (x217v0) { return null; }
    const L = game._smartLedger || [];
    if (!gh.length || !L.length) return null;
    const view = [];
    for (let i = 0; i < gh.length; i++) view.push({ useCard: [], damage: [], cardMove: [], _ledgerView: 1 });
    let used = 0;
    for (const e of L) {
      if (!e || e.kind !== "useCard" || typeof e.ri !== "number" || e.ri < 0 || e.ri >= gh.length) continue;
      if (!e._ev) continue;
      view[e.ri].useCard.push(e._ev);
      used++;
    }
    // 修217阶段6.1：cardMove 同样从账本的 lose 条目重建，顺序按账本 seq（即事发顺序）。
    // 勘误：引擎的 round.cardMove 不只收 lose——cardsDiscard / cardsGotoOrdering / cardsGotoSpecial /
    // cardsGotoPile 这几个 content 也会 push（content.js 2565/2602/2651/2692），只是 name 不是 "lose"。
    // 身份引擎与 smartHistoryCache 读 cardMove 时只认 name==="lose"（gain 分支引擎从不写入，恒空），
    // 所以视图只重建 lose 子序列，并拿「引擎轮记录里 name==="lose" 的子序列」逐对象校验。
    for (const e of L) {
      if (!e || e.kind !== "lose" || typeof e.ri !== "number" || e.ri < 0 || e.ri >= gh.length) continue;
      if (!e._ev) continue;
      view[e.ri].cardMove.push(e._ev);
    }
    for (let i = 0; i < gh.length; i++) {
      const a = view[i].useCard;
      const b = (gh[i] && gh[i].useCard) || [];
      if (a.length !== b.length) return null;
      for (let j = 0; j < b.length; j++) if (a[j] !== b[j]) return null;
      // cardMove 逐对象校验「lose 子序列」：账本由 lose 条目重建，必须与引擎轮记录里 name==="lose" 的事件完全一致。
      const am = view[i].cardMove;
      const bm = ((gh[i] && gh[i].cardMove) || []).filter((mv) => mv && mv.name === "lose");
      if (am.length !== bm.length) return null;
      for (let j = 0; j < bm.length; j++) if (am[j] !== bm[j]) return null;
      if (gh[i] && gh[i]._smartRoundNo !== void 0) view[i]._smartRoundNo = gh[i]._smartRoundNo;
    }
    game._smartLedgerView217 = { rounds: view.length, useCard: used };
    return view;
  }
  // 阶段5 对拍审计（只读）：账本按轮视图 vs 引擎权威记录 _status.globalHistory。
  // MATCH = 引擎已在用账本视图（或视图与引擎逐对象一致）；FALLBACK = 账本视图缺/不一致，引擎退回旧数据源。
  smartLedgerAuditView217() {
    if (typeof game === "undefined" || !game) return null;
    const gh = _status.globalHistory || [];
    let ghUse = 0, withEv = 0, withRi = 0;
    const L = game._smartLedger || [];
    for (const e of L) {
      if (!e || e.kind !== "useCard") continue;
      if (e._ev) withEv++;
      if (typeof e.ri === "number" && e.ri >= 0) withRi++;
    }
    for (let i = 0; i < gh.length; i++) ghUse += ((gh[i] && gh[i].useCard) || []).length;
    const v = get.smartLedgerRounds217();
    let viewUse = 0, ghMove = 0, ghLoseMove = 0, viewMove = 0;
    const bad = [];
    for (let i = 0; i < gh.length; i++) {
      const b = (gh[i] && gh[i].useCard) || [];
      const a = v ? v[i].useCard : [];
      viewUse += a.length;
      const bm2 = (gh[i] && gh[i].cardMove) || [];
      ghMove += bm2.length;
      for (const mv2 of bm2) if (mv2 && mv2.name === "lose") ghLoseMove++;
      if (v) viewMove += (v[i].cardMove || []).length;
      if (!v || a.length !== b.length) bad.push({ ri: i, view: v ? a.length : -1, gh: b.length });
    }
    const out = {
      rounds: gh.length,
      engineOn: game._smartLedgerView217On ? 1 : 0,
      histOn: game._smartLedgerHist217On ? 1 : 0,
      ghUse,
      ledgerUse: L.filter((e) => e && e.kind === "useCard").length,
      withEv, withRi, viewUse,
      ghMove, ghLoseMove, viewMove,
      viewOk: !!v,
      badRounds: bad.slice(0, 10),
      verdict: (v && !bad.length && viewUse === ghUse) ? "MATCH" : "FALLBACK"
    };
    game._smartLedgerAuditView217 = out;
    return out;
  }
  // 阶段6.1 诊断（只读）：不做「失败即 null」的短路，逐轮报出 useCard / lose 子序列 的第一处分歧，
  // 供视图回退时定位是哪一版账目漏记、多记或顺序不一致。
  smartLedgerDiag217() {
    if (typeof game === "undefined" || !game) return null;
    let gh = [];
    try { gh = _status.globalHistory || []; } catch (x217d0) { return null; }
    const L = game._smartLedger || [];
    const vu = [], vm = [];
    for (let i = 0; i < gh.length; i++) { vu.push([]); vm.push([]); }
    for (const e of L) {
      if (!e || !e._ev) continue;
      if (e.kind === "useCard" && e.ri >= 0 && e.ri < gh.length) vu[e.ri].push(e._ev);
      if (e.kind === "lose" && e.ri >= 0 && e.ri < gh.length) vm[e.ri].push(e._ev);
    }
    let badU = [], badM = [];
    for (let i = 0; i < gh.length; i++) {
      const bu = (gh[i] && gh[i].useCard) || [];
      if (vu[i].length !== bu.length) badU.push({ ri: i, v: vu[i].length, g: bu.length });
      else for (let j = 0; j < bu.length; j++) if (vu[i][j] !== bu[j]) { badU.push({ ri: i, at: j, seq: L.indexOf(L.find((e) => e && e._ev === vu[i][j])) }); break; }
      const bm = ((gh[i] && gh[i].cardMove) || []).filter((mv) => mv && mv.name === "lose");
      if (vm[i].length !== bm.length) badM.push({ ri: i, v: vm[i].length, g: bm.length });
      else for (let j = 0; j < bm.length; j++) if (vm[i][j] !== bm[j]) { badM.push({ ri: i, at: j }); break; }
    }
    const out = { rounds: gh.length, badU: badU.slice(0, 12), badUn: badU.length, badM: badM.slice(0, 12), badMn: badM.length };
    game._smartLedgerDiag217 = out;
    return out;
  }
  // 阶段4 对拍审计（只读）：杂项取证是"同一写点双写"（旧旁路数组 + 新账本），所以对拍口径
  // 就是逐类比对条数——旧数组里有几条，账本里对应的 kind 就必须有几条。
  // 注意：旧旁路数组各自有上限裁剪（skillHits>300 砍100、zhuHelp>200 砍60、theft>80 shift、
  // jieming>500 shift、marks>400 砍头），一旦触发裁剪，旧数组会比账本少，属预期差异。
  smartLedgerAuditMisc217() {
    if (typeof game === "undefined" || !game) return null;
    const L = game._smartLedger || [];
    const cnt = (k) => L.filter((e) => e && e.kind === k).length;
    const marks = game._smartMarks || [];
    const named = marks.filter((m) => m && m.name).length;
    const rende = marks.filter((m) => m && !m.name).length;
    const rows = {
      skillHit: [cnt("skillHit"), (game._smartSkillHits || []).length],
      zhuHelp: [cnt("zhuHelp"), (game._smartZhuHelp || []).length],
      jiemingHelp: [cnt("jiemingHelp"), (game._smartJiemingHelp193 || []).length],
      theft: [cnt("theft"), (game._smartTheftLog216 || []).length],
      mark: [cnt("mark"), named],
      helpGive: [cnt("helpGive"), rende],
      helpMain: [L.filter((e) => e && e.kind === "helpGive" && e.snap && e.snap.strong).length, (game._smartHelpMain || []).length],
    };
    const diff = [];
    for (const k in rows) {
      if (rows[k][0] !== rows[k][1]) diff.push({ cat: k, ledger: rows[k][0], legacy: rows[k][1] });
    }
    const out = { rows, diff, verdict: diff.length ? "DIFF" : "MATCH" };
    game._smartLedgerAuditMisc217 = out;
    return out;
  }
  smartDamageLedger217(event, option) {
    try {
      if (!event || !option || option.state !== "end") return;
      if (typeof game === "undefined" || !game) return;
      // 修217：damage 事件有 7 个内容步骤，全局 onDamage 收尾钩子每个步骤的 afterExecute 都触发一次。
      // 用事件对象本身去重：第一次落账（source/player/card/nature 都稳定），后续步骤只刷新 num
      // （checkDamage1~4 可能在步骤 1~4 里改伤，须以最终 num 为准）。
      if (event._smartLedger217Rec) {
        if (typeof event.num === "number" && event.num >= 0) event._smartLedger217Rec.num = event.num;
        // 修217勘误：伤害被后续步骤取消（天香“防止此伤害并转移”等）→ 这笔记账作废（num 归 0）。
        if (event._cancelled) event._smartLedger217Rec.num = 0;
        return;
      }
      // 修217勘误：步体里已 finish/cancel（天香在第一步就防止了伤害）→ 伤害没发生，不落账。
      // 正常伤害在上一步 afterExecute 时 finished 仍是 false（编译器跑完最后一步才置位），不会被误伤。
      if (event.finished || event._cancelled) return;
      const src = event.source;
      const tgt = event.player;
      if (!src || !tgt || src === tgt) return;
      const num = event.num || 1;
      if (num <= 0) return; // 伤害已被完全减免，不落账
      let tPub = "?";
      try {
        if (tgt === game.zhu || tgt.identity === "zhu") tPub = "zhu";
        else if (tgt.identityShown || (typeof tgt.isAlive === "function" && !tgt.isAlive())) {
          tPub = tgt.identity === "mingzhong" ? "zhong" : String(tgt.identity || "?");
        }
      } catch (x217p) { tPub = "?"; }
      let card = "";
      try { card = event.card && event.card.name ? String(event.card.name) : ""; } catch (x217c) { card = ""; }
      const rec = get.smartLedgerEntry({
        round: game.roundNumber || 0,
        ri: get.smartLedgerRi217(),
        actor: get.smartIdKey(src),
        target: get.smartIdKey(tgt),
        kind: "damage",
        num,
        card: card || void 0,
        ev: event,
        snap: { tPub, nature: event.nature || "" },
      });
      if (rec) {
        event._smartLedger217Rec = rec;
        try { get.smartBump("ledgerDamage217"); } catch (x217b) { }
      }
    } catch (e217d) { }
  }
  smartIdEngine() {
    if (lib.smartAI === false || !game || !game.zhu || typeof _status === "undefined") return null;
    if (_status._smartIdCalc) return game._smartIdEng || null;
    _status._smartIdCalc = true;
    try {
      return get.smartIdEngineBuild();
    } finally {
      _status._smartIdCalc = false;
    }
  }
  smartIdEngineBuild() {
    const all = (game.players || []).concat(game.dead || []);
    const keyOf = (p) => get.smartIdKey(p);
    // 修217阶段5：身份引擎读的“公开流水”从 _status.globalHistory 换成账本按轮视图（smartLedgerRounds217）。
    // 视图逐轮逐对象与引擎记录校验通过才用；不完整（如账本被上限裁剪掉最早几轮）整体回退旧数据源，零行为差异。
    // 修217阶段6.3a：身份引擎不再经过「按轮视图」中转，直接按 seq 顺序消费账本条目，
    // 现搭一份只含 useCard / lose 的轮槽数组（与视图内容等价，但事实源就是账本本身，不依赖视图校验能否通过）。
    // _smartLedgerView217On: 2=账本直读；1=旧视图；0=回退引擎记录。
    let GH217 = null;
    try {
      const L217a = game._smartLedger || [];
      if (L217a.length) {
        const arr217a = [];
        for (const en217a of L217a) {
          if (!en217a || !en217a._ev || typeof en217a.ri !== "number" || en217a.ri < 0) continue;
          let slot217a = arr217a[en217a.ri];
          if (!slot217a) slot217a = arr217a[en217a.ri] = { useCard: [], damage: [], cardMove: [] };
          if (en217a.kind === "useCard") slot217a.useCard.push(en217a._ev);
          else if (en217a.kind === "lose") slot217a.cardMove.push(en217a._ev);
        }
        let any217a = false;
        for (let ir217a = 0; ir217a < arr217a.length; ir217a++) {
          if (!arr217a[ir217a]) arr217a[ir217a] = { useCard: [], damage: [], cardMove: [] };
          else any217a = true;
        }
        if (any217a) GH217 = arr217a;
      }
    } catch (x217dl) { GH217 = null; }
    if (GH217) { try { game._smartLedgerView217On = 2; } catch (x217gon2) { } }
    if (!GH217) {
      try { GH217 = get.smartLedgerRounds217 ? get.smartLedgerRounds217() : null; } catch (x217gh) { GH217 = null; }
      try { game._smartLedgerView217On = GH217 ? 1 : 0; } catch (x217gon) { }
      if (!GH217) { try { GH217 = _status.globalHistory || []; } catch (x217gh2) { GH217 = []; } }
    }
    // 修197：_smartZhuHelp[].p 可能是 playerid/name 原值，也可能是 pN 规范键，统一转成 pN 再和状态机/行为键比较。
    const normZhuKey195 = (raw) => {
      const rs = String(raw == null ? "" : raw);
      for (const pz of all) {
        if (!pz) continue;
        if (keyOf(pz) === rs || String(pz.playerid != null ? pz.playerid : "") === rs || String(pz.name || "") === rs) return keyOf(pz);
      }
      return rs;
    };
    // 修195/197/199/200/201/205/206/207/208/209/210/211/212/213/214/215：缓存规则升级；修215升到215（夺牌取证改读事发轮次 _smartRoundNo，修「第 1 轮突袭越主表忠因结算时轮次错位被跳过」；重建前清空 _smartTheftDir 防重复累积）清一次旧缓存。
    // 4.0.1 升级到 402：同一遍状态机 side165（alt/弃牌也看同遍刚定的身份）、快照缺失不再默认记忠、
    // 清除真实身份跳过与私有知情记证，旧缓存清一次按新口径重算定格。
    // 4.0.8 升级到 409：【鞬出】弃目标牌按掣政同口径入身份行为账本，旧缓存/快照清一次重算。
    // 4.0.9 升级到 410：去掉 _smartSkillHits 旧 anti 重复累加（统一 harmCtrl 定方向）、
    // 补【溃诛】摸牌 help 入账、修弃牌方向同遍已知身份/事发轮次，旧缓存与快照清一次重算定格。
    if (game && game._smartActDir195 !== 410) {
      game._smartActDir195 = 410;
      game._smartActDir151 = {};
      game._smartIdEng = null;
      game._smartCurrentNei201 = null;
      game._smartIdInferred401 = null;
      game._smartIdSnap217 = null;
      game._smartHist = null;
      game._smartHist217Fold = null;
      game._smartTheftDir = [];
      game._smartKuizhuHelp409 = [];
      game._smartKuizhuKeys409 = {};
    }
    let ver = "";
    try {
      const rounds = _status.globalHistory || [];
      let uc = 0, dc = 0, mc = 0;
      for (const r of rounds) {
        if (!r) continue;
        uc += (r.useCard || []).length;
        dc += (r.damage || []).length;
        mc += (r.cardMove || []).length;
      }
      const toss = all.map((p) => {
        const t = p && p.storage && p.storage.smartToss;
        return keyOf(p) + ":" + (t ? (t.pts || 0) + "/" + (t.round || 0) : "-");
      }).join(",");
      ver = rounds.length + "|" + uc + "|" + dc + "|" + mc + "|" + toss + "|" + (game._smartSkillHitRev || 0) + "|" + (game._smartTheftDir ? game._smartTheftDir.length : 0) + "|" +
        "MV" + (game._smartLedger || []).filter((e400v) => e400v && e400v.kind === "moveCard").length + "|" +
        "DM" + (game._smartLedger || []).filter((e400v) => e400v && e400v.kind === "dimeng").length + "|" +
        "DC" + (game._smartLedger || []).filter((e400v) => e400v && e400v.kind === "decline").length + "|" +
        "MR" + (game._smartMarkRev || 0) + "|" +
        "TL" + ((game._smartTheftLog216 || []).length) + "|" +
        "T" + all.map((p) => ((p && p.storage && p.storage.smartTossMain && p.storage.smartTossMain.hits) || 0)).join(".") + "|" +
        all.map((p) => (p && typeof p.isAlive === "function" && p.isAlive() ? 1 : 0)).join("") + "|" +
        "D" + all.map((p) => ((p && p.storage && p.storage.smartDiscDir && p.storage.smartDiscDir.length) || 0)).join(".") + "|" +
        // 修194：黄天帮主、节命给牌、实时技能伤害日志变化时也必须让 ver 失效，否则会命中旧引擎缓存。
        // 4.0.9：溃诛给牌日志同样纳入版本号。
        "X" + ((game._smartDmgLog194 || []).length) + "/" + (game._smartZhuHelpRev || 0) + "/" + ((game._smartJiemingHelp193 || []).length) + "/" + ((game._smartKuizhuHelp409 || []).length);
    } catch (e) {
      ver = "";
    }
    if (game._smartIdEng && game._smartIdEng.ver === ver) return game._smartIdEng;
    const role = {};
    for (const p of all) {
      if (!p) continue;
      if (p === game.zhu || p.identity === "zhu") {
        role[keyOf(p)] = "zhu";
        continue;
      }
      let shown = false;
      try {
        shown = !!(p.identityShown || (typeof p.isAlive === "function" && !p.isAlive()));
      } catch (e) {
        shown = false;
      }
      if (shown && p.identity) role[keyOf(p)] = p.identity === "mingzhong" ? "zhong" : p.identity;
    }
    // 已经公开的身份（主公 / 已阵亡 / 主动翻牌）本来就占配额，
    // 不先扣掉就会出现"死了的内奸 + 新猜的内奸 = 两个内"这种超编。
    let preFan = 0, preZhong = 0, preNei = 0;
    for (const k in role) {
      if (role[k] === "fan") preFan++;
      else if (role[k] === "zhong") preZhong++;
      else if (role[k] === "nei") preNei++;
    }
    // —— 3.0.55 证据采集：只认「谁对谁做了什么」的公开流水 ——
    // 3.0.54 的账本走 smartTraitorParts，它对"身份还没公开的人"直接不记账，
    // 结果张角(内) 用【雷击】打夏侯惇(忠) 这种明着打我方的事一条都没进账，
    // 主忠眼里他一直是好人 +4.5，反清完还不能打他。这里改成自己扫流水，不看阵营。
    const ATTK55 = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "jiedao", "qizha", "jinglei", "tiaoxin"];
    const CTRL55 = ["guohe", "shunshou", "lebu", "bingliang"];
    const AOE55 = ["nanman", "wanjian", "luanwu", "luanji", "wugu", "taoyuan"];
    // ===== 修217阶段6.3b-2：事实快照（常驻增量）=====
    // 已经收官的轮（账本最后一轮之前的轮）公开流水不再变化：H55/T55/J55/combo/acts 的逐轮扫描只做一次，
    // 结果常驻 game._smartIdSnap217；实时旁路日志（弃牌/节命/黄天/伤害/技能/夺牌）按数组长度游标只追加新尾巴。
    // 每次重建只处理：新增的收官轮 + 未收官末轮（现算不提交） + 新增日志；身份归类（calcPlaced151/ev）仍按现有身份表现算。
    const cp2_217 = (m) => { const o = {}; for (const k in m) o[k] = Object.assign({}, m[k]); return o; };
    const Lref217 = game._smartLedger || null;
    const seqNow217 = game._smartLedgerSeq || 0;
    const fresh217 = () => ({
      ledger: Lref217, seqHi: seqNow217, ghLen: GH217.length,
      doneEv: 0, doneActs: 0, doneWux: 0,
      H55: {}, T55: {}, J55: {}, comboZhu: {}, comboEvts: [], tieUsed: {},
      acts: [], extra: [],
      cur: { jm: 0, kz: 0, zhu: 0, dmg: 0, sk: 0, th: 0, mv: 0, dm: 0, disc: {} },
    });
    let S217 = game._smartIdSnap217;
    let bad217 = !S217;
    if (!bad217) {
      try {
        if (S217.ledger !== Lref217) bad217 = true;
        else if (seqNow217 < (S217.seqHi || 0)) bad217 = true;
        else if (GH217.length < S217.ghLen) bad217 = true;
        else if (S217.doneEv > GH217.length || S217.doneActs > GH217.length || S217.doneWux > GH217.length) bad217 = true;
        else if ((game._smartJiemingHelp193 || []).length < S217.cur.jm) bad217 = true;
        else if ((game._smartKuizhuHelp409 || []).length < (S217.cur.kz || 0)) bad217 = true;
        else if ((game._smartZhuHelp || []).length < S217.cur.zhu) bad217 = true;
        else if ((game._smartDmgLog194 || []).length < S217.cur.dmg) bad217 = true;
        else if ((game._smartSkillHits || []).length < S217.cur.sk) bad217 = true;
        else if ((game._smartTheftDir || []).length < S217.cur.th) bad217 = true;
        else {
          let mvNow400 = 0, dmNow400 = 0;
          for (const em400 of (game._smartLedger || [])) {
            if (em400 && em400.kind === "moveCard") mvNow400++;
            else if (em400 && em400.kind === "dimeng") dmNow400++;
          }
          if (mvNow400 < (S217.cur.mv || 0)) bad217 = true;
          else if (dmNow400 < (S217.cur.dm || 0)) bad217 = true;
        }
        if (!bad217) {
          for (const pz217 of all) {
            if (!pz217) continue;
            const dd217 = pz217.storage && pz217.storage.smartDiscDir;
            const cu217 = S217.cur.disc[keyOf(pz217)] || 0;
            if ((dd217 ? dd217.length : 0) < cu217) { bad217 = true; break; }
          }
        }
      } catch (x217bad) { bad217 = true; }
    }
    if (bad217) S217 = fresh217();
    game._smartIdSnap217 = S217;
    S217.seqHi = seqNow217;
    S217.ghLen = GH217.length;
    const H55 = cp2_217(S217.H55);
    const comboZhu55 = Object.assign({}, S217.comboZhu);
    // 修193b：记录已经判定为“送闪配合”的那张杀事件，身份状态机首次入账时直接记友好行为 help。
    const comboEvt55 = new Set();
    for (const ce217 of S217.comboEvts) comboEvt55.add(ce217);
    const T55 = cp2_217(S217.T55);
    const J55 = cp2_217(S217.J55);
    const put55 = (m, a, b, v) => {
      if (!a || !b || a === b || !v) return;
      if (!m[a]) m[a] = {};
      m[a][b] = (m[a][b] || 0) + v;
    };
    // 4.0.4（用户口径）：张角不管是什么身份，别人用“杀/火杀/雷杀/兵杀”打他都不记录行为（H55/配合/状态机都不进）。
    const isZj404 = (p) => {
      try {
        if (!p) return false;
        const nmz = String(p.name || "").toLowerCase();
        const trz = String(get.translation(p) || "");
        return nmz.indexOf("zhangjiao") >= 0 || trz.indexOf("张角") >= 0;
      } catch (eZj404) { return false; }
    };
    const zjKeys404 = (() => {
      const o = {};
      try {
        for (const pz of all) if (pz && isZj404(pz)) o[keyOf(pz)] = 1;
      } catch (eZjK404) { }
      return o;
    })();
    const isSha404 = (nm) => nm === "sha" || nm === "huosha" || nm === "leisha" || nm === "bingsha";
    // 4.0.6（用户口径）：像黄忠【烈弓】把目标压成“不能闪”的杀（useCard.directHit 命中目标），是实打实的敌对行为，不算送闪配合。
    const directHitKey404 = (evt, tk) => {
      try {
        if (!evt || !tk || !evt.directHit) return false;
        const dh = evt.directHit;
        for (let i = 0; i < dh.length; i++) {
          const q = dh[i];
          if (q && keyOf(q) === tk) return true;
        }
      } catch (eDH404) { }
      return false;
    };
    // 4.0.7：useCard 事发当场已钉下“公开信息明知张角当前没闪”（空手或手牌全明无闪）。
    const noShanKey404 = (evt, tk) => {
      try {
        if (!evt || !tk || !evt._smartNoShan404) return false;
        const arr = evt._smartNoShan404;
        for (let i = 0; i < arr.length; i++) {
          if (arr[i] && keyOf(arr[i]) === tk) return true;
        }
      } catch (eNS404q) { }
      return false;
    };
    // 修165：把回合行动者、流离事件、施放时可达目标预处理到本轮扫描的临时表。
    const turnLog165 = (game && game._smartTurnLog) || {};
    const liuliEvt165 = new Set();
    const snapByEvt165 = new Map();
    try {
      const roundsPre165 = GH217;
      const liLog165 = (game && game._smartLiuliLog) || [];
      for (const L165 of liLog165) {
        const ri165 = (L165.h || 0) - 1;
        const rr165 = roundsPre165[ri165];
        if (!rr165) continue;
        for (const ee165 of rr165.useCard || []) {
          if (!ee165 || !ee165.player || !ee165.card) continue;
          if (liuliEvt165.has(ee165)) continue;
          if (keyOf(ee165.player) === L165.a && ee165.card.name === L165.card) { liuliEvt165.add(ee165); break; }
        }
      }
      const snapQue165 = {};
      for (const ss165 of (game && game._smartUseSnap) || []) {
        const qk165 = (ss165.h || 0) + "|" + ss165.a + "|" + ss165.card;
        (snapQue165[qk165] = snapQue165[qk165] || []).push(ss165);
      }
      for (let ri165 = 0; ri165 < roundsPre165.length; ri165++) {
        const rr165 = roundsPre165[ri165];
        if (!rr165) continue;
        for (const ee165 of rr165.useCard || []) {
          if (!ee165 || !ee165.player || !ee165.card) continue;
          const qk165 = (ri165 + 1) + "|" + keyOf(ee165.player) + "|" + ee165.card.name;
          const arr165 = snapQue165[qk165];
          if (arr165 && arr165.length) snapByEvt165.set(ee165, arr165.shift());
        }
      }
    } catch (e165pre) {
    }
    // 修202（同疾改目标）：优先取出牌声明时记录的原始目标键；缺快照时才退回结算后的 e.targets。
    const snapTgtKeys165 = (ev) => {
      try {
        const sn = snapByEvt165.get(ev);
        if (sn && Array.isArray(sn.targets) && sn.targets.length) return sn.targets.slice();
      } catch (x165s) {
      }
      return null;
    };
    try {
      // 修146：修133 的「主本轮对第三方造成伤害」一直算不出来——它读 r.damage，而回合记录里没有这个键。
      // 用户实测（郭嘉火杀张角换雷击，被标乐进当反骁果）：自检明明标了「配合」，送技能豁免却恒 0，
      // 郭嘉 bad=1→ 标乐进对他 −5.00。现在改从 smartDmgByRound145() 的按轮伤害取数。
      const rounds146 = GH217;
      let dmgBy146 = {};
      try {
        dmgBy146 = (get.smartDmgByRound145() || {}).byRound || {};
      } catch (x146) {
        dmgBy146 = {};
      }
      const scanEv146 = (ri146) => {
        const r = rounds146[ri146];
        if (!r) return;
        // 修119/181：拆/顺判定区乐/兵＝帮忙解判定；闪电、孙尚香装备、无结果整条不记；手牌/装备＝敌对。
        // 这里先把「help/none」按 actor>target 计入待跳过表，再在下面等量扣掉 H55，只有 help 记进 J55。
        const jgLeft19 = {};
        for (const e of r.useCard || []) {
          if (!e || !e.player) continue;
          const nm19 = e.card && e.card.name;
          if (nm19 !== "guohe" && nm19 !== "shunshou") continue;
          for (const t of e.targets || []) {
            if (!t || t === e.player) continue;
            let gr19 = "harm";
            try { gr19 = get.smartGuoheShunResult181(e, e.player, t, r); } catch (x19) { gr19 = "harm"; }
            if (gr19 === "harm") continue;
            const jk19 = keyOf(e.player) + ">" + keyOf(t);
            jgLeft19[jk19] = (jgLeft19[jk19] || 0) + 1;
            if (gr19 === "help") {
              put55(J55, keyOf(e.player), keyOf(t), 1);
              try { get.smartBump("judgeHelp19"); } catch (x) {
              }
            }
          }
        }
        // 修133：先算出本轮的伤害配对（谁打掉谁的血、谁对第三方造成过伤害），给下面的配合判定用。
        const dmgIn55 = {};
        const dmgTgt55 = {};
        const dmgSrc146 = dmgBy146[ri146] || [];
        if (dmgSrc146.length) {
          try { get.smartBump("dmgSrc133"); } catch (x146) {
          }
        }
        for (const dm133 of dmgSrc146) {
          if (!dm133 || !dm133.source || !dm133.player || dm133.source === dm133.player) continue;
          if ((dm133.num || 1) <= 0) continue;
          dmgIn55[keyOf(dm133.source) + ">" + keyOf(dm133.player)] = 1;
          const sk133 = keyOf(dm133.source);
          if (!dmgTgt55[sk133]) dmgTgt55[sk133] = [];
          dmgTgt55[sk133].push(keyOf(dm133.player));
        }
        // 修136：本轮被技能强制出去的（谁>谁）配对，伤害那一圈遇到就不再算一次。
        const forcedPair136 = {};
        // 修142：本轮的「借刀」配对：被借刀者 → { by: 发动者, n: 事件序号 }。
        // 借刀杀人的敌意方向是「发动者 → 指向目标」，不是「发动者 → 被借刀、被迫出杀的人」。
        const jdBy55 = {};
        let fi55 = 0;
        for (const e of r.useCard || []) {
          if (!e || !e.player) continue;
          const s55 = keyOf(e.player);
          const nm55 = e.card && e.card.name;
          if (!nm55) continue;
          fi55++;
          if (liuliEvt165.has(e)) {
            try { get.smartBump("liuliSkip165"); } catch (x165a) { }
            continue;
          }
          if (ATTK55.indexOf(nm55) >= 0) {
            const sn165b = snapByEvt165.get(e);
            const own55 = (sn165b && sn165b.own) || "";
            if (own55 && own55 !== s55 && nm55 !== "jiedao") {
              try { get.smartBump("nonTurnDmg165"); } catch (x165b) { }
              continue;
            }
          }
          if (nm55 === "tao") {
            for (const t of e.targets || []) put55(T55, s55, keyOf(t), 1);
            continue;
          }
          if (AOE55.indexOf(nm55) >= 0) continue;
          if (ATTK55.indexOf(nm55) < 0 && CTRL55.indexOf(nm55) < 0) continue;
          // 修142：借刀杀人只登记配对，不记「发动者→被借刀者」的敌意。
          // 左慈(忠) 借刀逼袁术(忠) 去打内奸颜良文丑，老账本记成「左慈打袁术」，
          // 主公对左慈 5.70→−5.00，反清完点名把真忠点成内。真正的账由 damage 那圈记到发动者头上。
          if (nm55 === "jiedao") {
            const tt142 = (e.targets || []).find((q) => q && q !== e.player);
            if (tt142) jdBy55[keyOf(tt142)] = { by: s55, n: fi55 };
            try { get.smartBump("jdSkip142"); } catch (x142) { }
            continue;
          }
          // 修142：被借刀逼出去的那张牌出自被迫方，不进被迫方的敌意账（口径同修136）。
          // 只豁免紧跟在借刀之后的两张牌，避免把他自己回合里的正常出牌也一起放过。
          const jdF142 = jdBy55[s55];
          if (jdF142 && jdF142.by && ATTK55.indexOf(nm55) >= 0 && fi55 - jdF142.n <= 2) {
            try { get.smartBump("jdForced142"); } catch (x142) { }
            continue;
          }
          // 修136（用户口径）：离间这类技能逼出来的牌，出牌的是被指定的那个人，主意是发动者出的。
          // 账本只认 useCard 的 player，于是忠臣黄忠被离间逼着跟主公决斗，被记成"主动打主公"，
          // 主公对他 2.70→−4.00→−5.00，第 3 轮铁索连环把最后一个忠臣连上。
          // 现在：被迫方不进敌意账；能追到发动者，就把这一下记到发动者头上（离间直接算损害）。
          let fs136 = null;
          try {
            fs136 = get.smartForceSrc(e);
          } catch (x136) {
            fs136 = null;
          }
          if (!fs136 && nm55 === "juedou" && e.card && e.card.suit == null && e.card.number == null) {
            fs136 = { skill: "离间", by: null };
          }
          if (fs136) {
            try {
              get.smartBump("forced136");
            } catch (x136) {
            }
            const by136 = fs136.by;
            for (const t of e.targets || []) {
              if (!t || t === e.player) continue;
              forcedPair136[s55 + ">" + keyOf(t)] = 1;
              if (by136 && by136 !== e.player && t !== by136) put55(H55, keyOf(by136), keyOf(t), 1);
            }
            continue;
          }
          const snapTk55 = ATTK55.indexOf(nm55) >= 0 ? snapTgtKeys165(e) : null;
          const loopKeys55 = snapTk55 || (e.targets || []).filter(Boolean).map((t) => keyOf(t));
          for (const tkey55 of loopKeys55) {
            if (!tkey55 || tkey55 === s55) continue;
            // 4.0.4：张角无论什么身份，被“杀/火杀/雷杀/兵杀”打中都不进 H55、不算送闪配合、不进任何身份证据；
            // 4.0.6/4.0.7：但烈弓等 directHit 不可闪、或公开信息明知张角当前没闪时，这刀是敌对行为，照常记录。
            if (zjKeys404[tkey55] && isSha404(nm55) && !directHitKey404(e, tkey55) && !noShanKey404(e, tkey55)) {
              try { get.smartBump("shaZhangjiaoSkip404"); } catch (e404s) { }
              continue;
            }
            // 修133：这张杀是「送闪配合」吗？主公没被这张牌打掉血、且主公随即打了第三方（不是他本人）。
            // 修195（给闪还是被电）：若是同轮刚通过【黄天】把闪交给主公的人对主公出杀，也算送闪配合——
            // 此时张角正在选雷击目标，雷击伤害还没结算，不能等“打了第三方”才认；只要主公没掉血就先算配合，
            // 若张角没闪真掉血，下一次重建时 dmgIn55 有记录会自动不成立。必须有同轮黄天给闪记录，反贼不能靠被杀洗白。
            let gaveShan195 = false;
            if (tkey55 === keyOf(game.zhu)) {
              try {
                const turnRound195 = (r && typeof r._smartRoundNo === "number" && r._smartRoundNo > 0) ? r._smartRoundNo : -1;
                for (const x195 of (game && game._smartZhuHelp) || []) {
                  if (!x195 || normZhuKey195(x195.p) !== s55) continue;
                  if (!/黄天/.test(String(x195.n || ""))) continue;
                  // 修199：同一轮黄天给闪者本人对主公出杀即算送闪配合（与 h 对账并行，避免回合记录边界差异漏判）。
                  if (turnRound195 > 0 && x195.r === turnRound195) { gaveShan195 = true; break; }
                  if (typeof x195.h === "number" && x195.h > 0) {
                    if (x195.h === ri146 + 1) { gaveShan195 = true; break; }
                  } else if (x195.r === (game.roundNumber || 0)) { gaveShan195 = true; break; }
                }
              } catch (e195c) { gaveShan195 = false; }
            }
            if (tkey55 === keyOf(game.zhu) && (nm55 === "sha" || nm55 === "huosha" || nm55 === "leisha" || nm55 === "bingsha") &&
              !directHitKey404(e, tkey55) && !noShanKey404(e, tkey55) &&
              !dmgIn55[s55 + ">" + tkey55] &&
              ((dmgTgt55[tkey55] || []).some((x133) => x133 !== s55) || gaveShan195)) {
              comboZhu55[s55] = (comboZhu55[s55] || 0) + 1;
              comboEvt55.add(e);
              try { if (gaveShan195 && !((dmgTgt55[tkey55] || []).some((x133) => x133 !== s55))) get.smartBump("giftComboSelf195"); } catch (e195b) { }
            }
            if (nm55 === "guohe" || nm55 === "shunshou") {
              const jk19 = s55 + ">" + tkey55;
              if ((jgLeft19[jk19] || 0) > 0) {
                jgLeft19[jk19]--;
                continue;
              }
            }
            put55(H55, s55, tkey55, 1);
          }
        }
        // 修145：影子打点——真实伤害事件取一遍并计数（不改判定）
        try { get.smartDmgByRound145(); } catch (e145) {
        }
        // 修144：借刀配对漏网诊断——useCard 扫完还剩几条没被消费
        try {
          if (!game._smartGuardCount) game._smartGuardCount = {};
          const n144 = Object.keys(jdBy55).length;
          game._smartGuardCount.jdPairUnused144 = (game._smartGuardCount.jdPairUnused144 || 0) + n144;
        } catch (x144) {
        }
        for (const e of r.damage || []) {
          if (!e || !e.source || !e.player) continue;
          if ((e.num || 1) <= 0) continue;
          // 修144：借刀配对到底有没有活到伤害事件
          try {
            if (!game._smartGuardCount) game._smartGuardCount = {};
            if (!Object.keys(jdBy55).length) {
              game._smartGuardCount.jdPairEmpty144 = (game._smartGuardCount.jdPairEmpty144 || 0) + 1;
            } else if (jdBy55[keyOf(e.source)]) {
              game._smartGuardCount.jdPairHit144 = (game._smartGuardCount.jdPairHit144 || 0) + 1;
            } else {
              game._smartGuardCount.jdPairMiss144 = (game._smartGuardCount.jdPairMiss144 || 0) + 1;
            }
          } catch (x144) {
          }
          // 修136：离间逼出来的决斗伤害同样不算被迫方的账（发动者的账在上面 useCard 那一步已经记过，
          // 这里不再重复记，免得貂蝉一次离间被算成两条）。
          let fd136 = null;
          try {
            fd136 = get.smartForceSrc(e);
          } catch (x136) {
            fd136 = null;
          }
          if (!fd136 && e.card && e.card.name === "juedou" && e.card.suit == null && e.card.number == null) {
            fd136 = { skill: "离间", by: null };
          }
          if (!fd136 && forcedPair136[keyOf(e.source) + ">" + keyOf(e.player)]) fd136 = { skill: "离间", by: null };
          if (fd136) {
            try {
              get.smartBump("forced136");
            } catch (x136) {
            }
            continue;
          }
          // 修129：群体牌（南蛮/万箭/乱武/乱击）扫出来的伤害只算半条证据。
          // 12-14 那局蔡琰(忠) 一张南蛮把主公也扫进去，主公掉 1 血 → H55 记满 1 分 →
          // 引擎把她定成"反"，反贼侧于是把她当 +2.50 同伙，鲁肃转头去砍自己人张飞。
          // 现在波及只记 0.5，要出现两次才够 1 分。
          let aoe55 = false;
          for (const u of r.useCard || []) {
            if (!u || u.player !== e.source || !u.card) continue;
            if (AOE55.indexOf(u.card.name) < 0) continue;
            if ((u.targets || []).indexOf(e.player) < 0) continue;
            aoe55 = true;
            break;
          }
          // 修148（用户口径④）：AOE 一律不算判断依据，半权也不给。
          if (aoe55 || (e.card && AOE55.indexOf(e.card.name) >= 0)) {
            try { get.smartBump("aoeNoEvi148"); } catch (x148) {
            }
            continue;
          }
          // 修202（同疾改目标）：被同疾/流离改到其他目标造成的伤害，方向已按出牌声明时的原目标记过，不按被转目标重复记账。
          if (e.card && ATTK55.indexOf(e.card.name) >= 0) {
            let redirected55 = false;
            const dtk55 = keyOf(e.player);
            for (const u55 of r.useCard || []) {
              if (!u55 || u55.player !== e.source || !u55.card || u55.card.name !== e.card.name) continue;
              const sk55 = snapTgtKeys165(u55);
              if (!sk55 || sk55.indexOf(dtk55) >= 0) continue;
              if ((u55.targets || []).some((q55) => q55 && keyOf(q55) === dtk55)) {
                redirected55 = true;
                break;
              }
            }
            if (redirected55) {
              try { get.smartBump("redirectDmg202"); } catch (x202d) { }
              continue;
            }
          }
          put55(H55, keyOf(e.source), keyOf(e.player), (e.num || 1));
          // 修142：被借刀逼出来的伤害，主意是借刀的人出的（凶手是被逼的，记半权给发动者）。
          const jd142 = jdBy55[keyOf(e.source)];
          if (jd142 && jd142.by) {
            try { get.smartBump("jdDmgSeen142"); } catch (x142) { }
          }
          if (jd142 && jd142.by && jd142.by !== keyOf(e.player)) {
            put55(H55, jd142.by, keyOf(e.player), 0.5);
            try { get.smartBump("jdCredit142"); } catch (x142) { }
          }
        }
      };
      // 修217阶段6.3b-2：只扫「新收官的轮」并提交快照，未收官的末轮现算不提交。
      const closedEv217 = Math.max(S217.doneEv, rounds146.length - 1);
      for (let ri146 = S217.doneEv; ri146 < closedEv217; ri146++) scanEv146(ri146);
      if (closedEv217 > S217.doneEv) {
        S217.H55 = cp2_217(H55);
        S217.T55 = cp2_217(T55);
        S217.J55 = cp2_217(J55);
        S217.comboZhu = Object.assign({}, comboZhu55);
        S217.comboEvts = Array.from(comboEvt55);
        S217.doneEv = closedEv217;
      }
      for (let ri146 = closedEv217; ri146 < rounds146.length; ri146++) scanEv146(ri146);
    } catch (e) {
    }
    const taoOn = (p, t) => {
      const k = keyOf(p);
      const tk = keyOf(t);
      return (T55[k] && T55[k][tk]) || 0;
    };
    const harmTo = (p, t) => {
      const k = keyOf(p);
      const tk = keyOf(t);
      return (H55[k] && H55[k][tk]) || 0;
    };
    const helpJudge = (p, t) => {
      const k = keyOf(p);
      const tk = keyOf(t);
      return (J55[k] && J55[k][tk]) || 0;
    };
    const zhuHelp = (p) => {
      try {
        return get.smartZhuSkillHelpOf ? get.smartZhuSkillHelpOf(p) || 0 : 0;
      } catch (e) {
        return 0;
      }
    };
    // 第一类证据：直接针对主公——有益＝忠（送牌/桃/帮拆判定区/配合主公技），有害＝反（杀/锦囊/技能）
    const base = {};
    for (const p of all) {
      if (!p) continue;
      const k = keyOf(p);
      if (role[k]) continue;
      let good = 0;
      let bad = harmTo(p, game.zhu);
      let zh22 = 0;
      let helpFan400 = 0;
      let refuseM400 = 0, refuseF400 = 0;
      try { helpFan400 = get.smartHelpFan(p) || 0; } catch (x400hf) { helpFan400 = 0; }
      try { refuseM400 = get.smartRefuseM(p) || 0; refuseF400 = get.smartRefuseF(p) || 0; } catch (x400rf) { refuseM400 = 0; refuseF400 = 0; }
      try {
        zh22 = zhuHelp(p);
        good = (get.smartHelpMain(p) || 0) + taoOn(p, game.zhu) + helpJudge(p, game.zhu) + Math.max(0, zh22) * 1.2;
        // 修123：暴虐/颂威这类系统触发的主公技，同势力角色主动选"不发动"＝不想帮主公＝表反动作
        if (zh22 < 0) bad += Math.abs(zh22) * 1.2;
      } catch (e) {
        good = taoOn(p, game.zhu);
      }
      base[k] = { good, bad, helpF: helpFan400, refuseM: refuseM400, refuseF: refuseF400 };
    }
    // 修133（用户裁定 A）：朝主公出杀、主公闪后发动反击技能打第三方（张角雷击这类）＝送闪配合，不进敌意账。
    // 病根：荀彧(忠) 为触发张角雷击吃了一张火杀，H55 按「牌名+目标」记成打主公 bad=1，
    // 配上拆判定区那条 good=1，正好落进「双面证据＝内奸嫌疑」，主公对他的锚点直接 −5，第 5 轮砍了最后一个忠。
    // 只对「另有帮主好证据」的人扣（good>=1），反贼不能靠一次送闪配合洗白。
    for (const p of all) {
      if (!p) continue;
      const k133 = keyOf(p);
      const b133 = base[k133];
      if (!b133) continue;
      const cb133 = comboZhu55[k133] || 0;
      // 修142：门槛从「另有帮主好证据 good>=1」改成「他对主的负面证据全部来自这类送闪配合」。
      // 郭嘉(忠) 第3/4/5轮 朝张角出杀换雷击，自检 3 条全标「配合、不计敌意」，但他没有别的帮主行为
      // （good=0），老门槛把他挡在外面，bad=3 → 主公对他恒 −5.00，第 6 轮直接贴乐不思蜀。
      // 送闪配合本身已经要求「这刀没掉血 ＋ 主公本轮对第三方造成伤害」，反贼靠这个洗不白。
      if (cb133 > 0 && b133.bad > 0 && b133.bad - cb133 <= 0.001) {
        b133.bad = Math.max(0, b133.bad - cb133);
        try { get.smartBump("giftStrike"); } catch (e133) {
        }
        // 修147：把「他这些负面证据里有多少条是送闪配合」留到账面上，给 smartIdAnchor 用。
        try {
          if (!game._smartGift146) game._smartGift146 = {};
          game._smartGift146[k133] = (game._smartGift146[k133] || 0) + cb133;
        } catch (x146) {
        }
      }
    }
    // 第二类证据：对上一类已经分出来的忠/反再作参照——打忠＝反、打反＝忠、帮忠＝忠、帮反＝反。
    // 用三轮互证：第 1 轮只靠"打主公"分出反，第 2 轮靠"打反"分出忠，第 3 轮才看得见"打忠"。
    let lab = {};
    for (const p of all) {
      if (!p) continue;
      const k = keyOf(p);
      if (role[k] && role[k] !== "zhu") lab[k] = role[k];
    }
    // 修191b：新一轮计算以“上一轮身份引擎已经确认的结论”为初始认知，
    // 让本次新出现的行为按当前已知身份直接定格；不再在同一批行为里靠后来迭代反推旧行为。
    try {
      const prevEng191 = game && game._smartIdEng;
      if (prevEng191 && prevEng191.role) {
        for (const pk191 in prevEng191.role) {
          const rv191 = prevEng191.role[pk191];
          if (!lab[pk191] && rv191 && rv191 !== "zhu") lab[pk191] = rv191;
        }
      }
    } catch (x191s) {
    }
    // 4.0.0：上一轮引擎清空重建时，用独立持久化的“已推定身份”和当前推定内奸继续作为认知基线。
    try {
      const pm401 = game && game._smartIdInferred401;
      if (pm401) {
        for (const pk401 in pm401) {
          const rv401 = pm401[pk401];
          if (!lab[pk401] && (rv401 === "zhong" || rv401 === "fan")) lab[pk401] = rv401;
        }
      }
      const cn401 = game && game._smartCurrentNei201;
      if (cn401 && cn401.key && !lab[cn401.key]) lab[cn401.key] = "nei";
    } catch (x401l) {
    }
    const tieBad = (p, labNow) => {
      let n = 0;
      try {
        for (const r of GH217) {
          for (const e of (r && r.useCard) || []) {
            if (!e || e.player !== p || !e.card || e.card.name !== "tiesuo") continue;
            for (const t of e.targets || []) {
              if (!t || t === p) continue;
              if (labNow[keyOf(t)]) continue;
              n++;
            }
          }
        }
      } catch (e) {
        n = 0;
      }
      return n;
    };
    // 修151a（用户口径）：身份引擎不再按整本旧账累计。按时间顺序扫公开行为，每人只记「最新一条行为」，
    // 新行为与上一条比：同性质→排进那一侧；相反→进内奸嫌疑并清掉旧记录只留本条；没旧记录→按本条排位。
    const acts151 = S217.acts.concat(S217.extra);
    const zk151 = keyOf(game.zhu);
    const tieLog154 = (game && game._smartLinkLog) || [];
    const tieUsed154 = Object.assign({}, S217.tieUsed);
    // 找这条铁索连环对应的链接日志：同目标、同一轮记录序号（或相邻 2 轮兜底），按顺序消耗
    const tieUnlock154 = (ri, tk) => {
      const hh = ri + 1;
      for (let i = 0; i < tieLog154.length; i++) {
        if (tieUsed154[i]) continue;
        const L = tieLog154[i];
        if (!L || L.k !== tk) continue;
        if (L.h !== hh) continue;
        tieUsed154[i] = 1;
        return L.locked === false;
      }
      for (let i = 0; i < tieLog154.length; i++) {
        if (tieUsed154[i]) continue;
        const L = tieLog154[i];
        if (!L || L.k !== tk) continue;
        if (Math.abs((L.h || 0) - hh) > 2) continue;
        tieUsed154[i] = 1;
        return L.locked === false;
      }
      return false;
    };
    try {
      const rounds151 = GH217;
      // 修194：日志钩子记下的是“当前回合 useCard 总条数 uc”，这里按 acts151 的 fi151 计数口径
      // （跳 AOE/借刀）换算成同一套 ord，保证技能伤害/骁果与前后用牌的顺序不颠倒。
      const fixOrd194 = (h, uc, fallback) => {
        if (typeof uc !== "number" || uc < 0) return fallback;
        const ri = Math.max(0, (h || 1) - 1);
        const rr = rounds151[ri];
        if (!rr || !rr.useCard) return ri * 1000 + Math.min(uc, 980) + 0.5;
        let cnt = 0;
        const lim = Math.min(uc, rr.useCard.length);
        for (let ii = 0; ii < lim; ii++) {
          const ee = rr.useCard[ii];
          if (!ee || !ee.player || !ee.card) continue;
          const nn = ee.card.name;
          if (!nn || AOE55.indexOf(nn) >= 0 || nn === "jiedao") continue;
          cnt++;
        }
        return ri * 1000 + cnt + 0.5 + Math.min(uc, 980) * 0.000001;
      };
      const scanActs151 = (ri151) => {
        const r = rounds151[ri151];
        if (!r) return;
        let fi151 = 0;
        let jdOrd214 = 0;
        for (const e of r.useCard || []) {
          if (!e || !e.player || !e.card) continue;
          const nm151 = e.card.name;
          if (!nm151) continue;
          if (AOE55.indexOf(nm151) >= 0) continue;
          if (liuliEvt165.has(e)) {
            fi151++;
            try { get.smartBump("liuliSkip165"); } catch (x165c) { }
            continue;
          }
          const sn151 = snapByEvt165.get(e);
          const own151 = (sn151 && sn151.own) || "";
          if (own151 && own151 !== keyOf(e.player) && ATTK55.indexOf(nm151) >= 0) {
            fi151++;
            try { get.smartBump("nonTurnDmg165"); } catch (x165d) { }
            continue;
          }
          let forced151 = false;
          try { forced151 = !!get.smartForceSrc(e); } catch (x151) { forced151 = false; }
          if (forced151) continue;
          if (nm151 === "jiedao") {
            // 修214（用户口径）：用出去的借刀杀人也进身份行为序列（直接行为方向，不是弃牌的反向取证）。
            // 出牌时有明确的被杀目标 C：C 已定性 → 按「想杀 C」记（C 主/忠→anti、C 反→pro）；
            // C 未定 → 按「想抢被借刀人 B 的武器」记到 B（B 主/忠→anti、B 反→pro、B 也未定→中性）。
            // t 先放 C、jb 放 B，结算时按当时 labNow 现算落点（同修213 弃牌的结构，方向不反转）。
            try {
              const a214 = keyOf(e.player);
              let b214 = null, c214 = null;
              const tk214 = snapTgtKeys165(e);
              if (tk214 && tk214.length) b214 = tk214[0];
              if (!b214) {
                try {
                  if (e.target && keyOf(e.target) !== a214) b214 = keyOf(e.target);
                  else if (e.targets && e.targets[0] && keyOf(e.targets[0]) !== a214) b214 = keyOf(e.targets[0]);
                } catch (x214b) { }
              }
              if (sn151 && Array.isArray(sn151.added) && sn151.added.length) c214 = sn151.added[0];
              if (!c214) {
                try {
                  if (e.addedTarget && keyOf(e.addedTarget) !== a214) c214 = keyOf(e.addedTarget);
                  else if (Array.isArray(e.addedTargets) && e.addedTargets[0] && keyOf(e.addedTargets[0]) !== a214) c214 = keyOf(e.addedTargets[0]);
                } catch (x214c) { }
              }
              const ord214 = ri151 * 1000 + fi151 + 0.4 + jdOrd214 * 0.001;
              jdOrd214++;
              if (c214 && b214 && c214 !== a214) {
                acts151.push({ a: a214, t: c214, jb: [b214], jd214: 1, k: "harm", ord: ord214, alt: null, ez207: null });
              } else if (b214 && b214 !== a214) {
                acts151.push({ a: a214, t: b214, k: "harm", ord: ord214, alt: null, ez207: null });
              }
              try { get.smartBump("jdUse214"); } catch (x214d) { }
            } catch (x314) { }
            continue;
          }
          fi151++;
          const snapTk151 = nm151 && ATTK55.indexOf(nm151) >= 0 ? snapTgtKeys165(e) : null;
          let alt151 = null;
          try {
            if (sn151 && sn151.reach) {
              const sel151 = {};
              const selList151 = snapTk151 || (e.targets || []).filter(Boolean).map((q) => keyOf(q));
              for (const st151 of selList151) if (st151 && st151 !== keyOf(e.player)) sel151[st151] = 1;
              alt151 = sn151.reach.filter((kk151) => kk151 !== keyOf(e.player) && !sel151[kk151]);
            }
          } catch (x165e) { alt151 = null; }
          const tList151 = snapTk151 || e.targets || [];
          // 修207：出牌瞬间记下的「打主效益 / 打目标效益」；undefined=无快照（沿用旧口径），null=当时打不到主公。
          const ez207 = sn151 ? (typeof sn151.effZhu === "number" ? sn151.effZhu : null) : undefined;
          const et207Of = (tk) => (sn151 && sn151.effTgt && typeof sn151.effTgt[tk] === "number") ? sn151.effTgt[tk] : undefined;
          for (const tRaw151 of tList151) {
            const t151 = tRaw151 && typeof tRaw151 === "object" ? tRaw151 : null;
            const tKey151 = t151 ? keyOf(t151) : tRaw151;
            if (!tKey151 || tKey151 === keyOf(e.player)) continue;
            // 4.0.7：目标张角吃“杀”整条不记行为；但 directHit 命中（烈弓等不能闪）或公开信息明知张角当前没闪时，算敌对行为照常记。
            if (zjKeys404[tKey151] && isSha404(nm151) && !directHitKey404(e, tKey151) && !noShanKey404(e, tKey151)) {
              try { get.smartBump("shaZhangjiaoSkip404"); } catch (e404c) { }
              continue;
            }
            if (nm151 === "tao") acts151.push({ a: keyOf(e.player), t: tKey151, k: "tao", ord: ri151 * 1000 + fi151 });
            else if (nm151 === "tiesuo") {
              // 修181（用户口径）：铁索只看使用瞬间对象的连环状态判断意图——
              // 本来已连环＝想帮他解锁（友好），本来没连环＝想锁上；不管最后解没解开都按意图记。
              let unlock181 = false;
              try {
                const tk181 = tKey151;
                if (sn151 && sn151.linked && Object.prototype.hasOwnProperty.call(sn151.linked, tk181)) {
                  unlock181 = !!sn151.linked[tk181];
                } else {
                  unlock181 = tieUnlock154(ri151, tk181);
                }
              } catch (x181t) { unlock181 = false; }
              acts151.push({ a: keyOf(e.player), t: tKey151, k: unlock181 ? "tieUnlock" : "tieLock", ord: ri151 * 1000 + fi151 });
              try { get.smartBump(unlock181 ? "tieUnlock154" : "tieLock154"); } catch (x154) {
              }
            }
            else if (nm151 === "guohe" || nm151 === "shunshou") {
              // 修181：顺/拆等结算丢牌结果出来才落行为，一条 useCard 只记一次：
              // 判定区乐/兵(含国色)=help；手牌/装备=harmCtrl；闪电、孙尚香装备、无结果=none 不记。
              let gr181 = "none";
              try { gr181 = get.smartGuoheShunResult181(e, e.player, t151, r); } catch (x181g) { gr181 = "none"; }
              if (gr181 === "help" || gr181 === "harm") {
                acts151.push({ a: keyOf(e.player), t: tKey151, k: gr181 === "help" ? "help" : "harmCtrl", ord: ri151 * 1000 + fi151, ez207: ez207, et207: et207Of(tKey151), alt: alt151 });
              }
            }
            else if (ATTK55.indexOf(nm151) >= 0) {
              // 修193b：送闪配合的那张杀已经定性为帮主，首次入账直接记 help（主忠目标→pro），不再记 harm/anti。
              if (comboEvt55.has(e) && tKey151 === zk151) {
                acts151.push({ a: keyOf(e.player), t: tKey151, k: "help", ord: ri151 * 1000 + fi151 });
              } else {
                acts151.push({ a: keyOf(e.player), t: tKey151, k: "harm", ord: ri151 * 1000 + fi151, alt: alt151, ez207: ez207, et207: et207Of(tKey151) });
              }
            }
            else if (CTRL55.indexOf(nm151) >= 0) acts151.push({ a: keyOf(e.player), t: tKey151, k: "harmCtrl", ord: ri151 * 1000 + fi151, ez207: ez207, et207: et207Of(tKey151), alt: alt151 });
          }
        }
        for (const e of r.damage || []) {
          if (!e || !e.source || !e.player || e.source === e.player) continue;
          if ((e.num || 1) <= 0) continue;
          // 4.0.7：张角（任意身份）被普通“杀”造成的伤害不补记；但烈弓等 directHit 或公开明知没闪时的杀照常记。
          if (zjKeys404[keyOf(e.player)]) {
            let dnm404 = "";
            let pu404 = null;
            try {
              dnm404 = (e.card && e.card.name) || "";
              if (typeof e.getParent === "function") pu404 = e.getParent("useCard");
              if (!dnm404 && pu404 && pu404.card) dnm404 = pu404.card.name || "";
            } catch (e404dmg) { dnm404 = ""; }
            if (isSha404(dnm404) && !(pu404 && (directHitKey404(pu404, keyOf(e.player)) || noShanKey404(pu404, keyOf(e.player))))) continue;
          }
          const own151b = turnLog165[ri151 + 1] || "";
          if (own151b && own151b !== keyOf(e.source)) {
            try { get.smartBump("nonTurnDmg165"); } catch (x165f) { }
            continue;
          }
          let forced151b = false;
          try { forced151b = !!get.smartForceSrc(e); } catch (x151) { forced151b = false; }
          if (forced151b) continue;
          let aoe151 = false;
          for (const u of r.useCard || []) {
            if (!u || u.player !== e.source || !u.card) continue;
            if (AOE55.indexOf(u.card.name) < 0) continue;
            if ((u.targets || []).indexOf(e.player) >= 0) { aoe151 = true; break; }
          }
          if (aoe151) continue;
          // 修202（同疾改目标）：被转移目标后的伤害不按被转目标重复记 harm；原目标方向已由 useCard 快照入账。
          if (e.card && ATTK55.indexOf(e.card.name) >= 0) {
            let redirected151 = false;
            const dtk151 = keyOf(e.player);
            for (const u151 of r.useCard || []) {
              if (!u151 || u151.player !== e.source || !u151.card || u151.card.name !== e.card.name) continue;
              const sk151 = snapTgtKeys165(u151);
              if (!sk151 || sk151.indexOf(dtk151) >= 0) continue;
              if ((u151.targets || []).some((q151) => q151 && keyOf(q151) === dtk151)) {
                redirected151 = true;
                break;
              }
            }
            if (redirected151) {
              try { get.smartBump("redirectDmg202"); } catch (x202a) { }
              continue;
            }
          }
          acts151.push({ a: keyOf(e.source), t: keyOf(e.player), k: "harm", ord: ri151 * 1000 + 900 });
        }
      };
      const actsBase217 = acts151.length;
      const closedActs217 = Math.max(S217.doneActs, rounds151.length - 1);
      for (let ri151 = S217.doneActs; ri151 < closedActs217; ri151++) scanActs151(ri151);
      // 修209（用户口径）：无懈可击挡掉「打主公/已定忠的单体负面锦囊」→ 给无懈者记一条帮（help）该目标的忠向行为。
      // 只认触发源确实是那张单体负面锦囊（决斗/火攻/过河/顺手/乐/兵）的无懈；AOE、五谷桃园、判定阶段的无懈都不记。
      // 目标是否为忠由状态机按目标当时定性自动映射（主/已定忠→pro，已定反→anti，未定不记）。
      try {
        const neg209 = ["juedou", "huogong", "guohe", "shunshou", "lebu", "bingliang"];
        const scanWux209 = (ri209) => {
          const rr209 = rounds151[ri209];
          if (!rr209) return;
          let idx209 = 0;
          for (const ue209 of rr209.useCard || []) {
            if (!ue209 || !ue209.player || !ue209.card) continue;
            const nm209 = ue209.card.name;
            if (!nm209) continue;
            if (AOE55.indexOf(nm209) >= 0 || nm209 === "jiedao") continue;
            idx209++;
            if (nm209 !== "wuxie") continue;
            let tg209 = null;
            try { tg209 = (typeof ue209.getTrigger === "function") ? ue209.getTrigger() : null; } catch (x209t) { tg209 = null; }
            if (!tg209 || tg209.name !== "useCard" || !tg209.card || neg209.indexOf(tg209.card.name) < 0) continue;
            const wu209 = keyOf(ue209.player);
            if (!wu209 || wu209 === zk151) continue;
            for (const tgp209 of (tg209.targets || [])) {
              const tk209 = tgp209 ? keyOf(tgp209) : "";
              if (!tk209) continue;
              acts151.push({ a: wu209, t: tk209, k: "help", ord: ri209 * 1000 + idx209 + 0.6 });
              try { get.smartBump("wuxieHelp209"); } catch (x209b) { }
            }
          }
        };
        // 修217阶段6.3b-2：收官轮的轮级 act 与无懈 act 一起提交常驻快照；末轮现算不提交。
        const closedW217 = Math.max(S217.doneWux, rounds151.length - 1);
        for (let ri209 = S217.doneWux; ri209 < closedW217; ri209++) scanWux209(ri209);
        if (closedActs217 > S217.doneActs || closedW217 > S217.doneWux) {
          S217.acts = S217.acts.concat(acts151.slice(actsBase217));
          S217.doneActs = closedActs217;
          S217.doneWux = closedW217;
          S217.tieUsed = Object.assign({}, tieUsed154);
        }
        for (let ri151 = closedActs217; ri151 < rounds151.length; ri151++) scanActs151(ri151);
        for (let ri209 = closedW217; ri209 < rounds151.length; ri209++) scanWux209(ri209);
      } catch (x209a) {
      }
      // 修217阶段6.3b-2：旁路日志按游标只消费新增条目；入账的同时写进常驻 extra，下一次直接复用。
      const pushExtra217 = (act) => { acts151.push(act); S217.extra.push(act); };
      // 修152g：弃牌方向并入同一状态机——弃掉本来能对某目标使用的进攻牌，按该目标当时/最终定性分方向
      for (const p152 of all) {
        if (!p152) continue;
        const dd152 = p152.storage && p152.storage.smartDiscDir;
        if (!dd152 || !dd152.length) continue;
        const kd217 = keyOf(p152);
        const fromD217 = S217.cur.disc[kd217] || 0;
        for (let di152 = fromD217; di152 < dd152.length; di152++) {
          const rec152 = dd152[di152];
          if (!rec152 || !rec152.reach) continue;
          // 4.0.9：优先用弃牌当下钉死的轮下标 ri，缺失时才退回 h-1，避免跨轮/无 flush 时 ord 落错轮。
          const ri152o = (typeof rec152.ri === "number" && rec152.ri >= 0) ? rec152.ri : Math.max(0, (rec152.h || 1) - 1);
          const ord152 = ri152o * 1000 + 950;
          const gid152 = keyOf(p152) + "#" + di152;
          for (const tk152 of rec152.reach) {
            if (!tk152 || tk152 === keyOf(p152)) continue;
            pushExtra217({ a: keyOf(p152), t: tk152, k: "disc", g: gid152, ord: ord152 });
          }
        }
        S217.cur.disc[kd217] = dd152.length;
      }
      // 修193a：把运行时记下的节命给牌（help）并入同一行为序列；状态机按目标身份自动给 pro/anti。
      try {
        const jmLog193 = (game && game._smartJiemingHelp193) || [];
        for (let ji193 = S217.cur.jm; ji193 < jmLog193.length; ji193++) {
          const jh193 = jmLog193[ji193];
          if (!jh193 || !jh193.a || !jh193.t || jh193.a === jh193.t) continue;
          const ord193 = typeof jh193.ord === "number" ? jh193.ord : (Math.max(0, (jh193.h || 1) - 1) * 1000 + 900);
          pushExtra217({ a: jh193.a, t: jh193.t, k: "help", ord: ord193 });
        }
        S217.cur.jm = jmLog193.length;
      } catch (x193acts) {
      }
      // 4.0.9：【溃诛】实际令非自己目标摸牌 → 并入同一身份行为序列，按受益者当时公开/推定身份定 pro/anti。
      try {
        const kzLog409 = (game && game._smartKuizhuHelp409) || [];
        const fromKZ409 = S217.cur.kz || 0;
        for (let kzIdx409 = fromKZ409; kzIdx409 < kzLog409.length; kzIdx409++) {
          const kz409 = kzLog409[kzIdx409];
          if (!kz409 || !kz409.a || !kz409.t || kz409.a === kz409.t) continue;
          const ordKZ409 = typeof kz409.ord === "number" ? kz409.ord : (Math.max(0, (kz409.h || 1) - 1) * 1000 + 960);
          pushExtra217({ a: kz409.a, t: kz409.t, k: "help", ord: ordKZ409 });
        }
        S217.cur.kz = kzLog409.length;
      } catch (x409acts) {
      }
      // 修195（用户口径）：黄天给闪直接记一条忠向行为（help 指向主公），状态机第一条即 pro，
      // 身份引擎据此把给闪者归到张角一方，张角雷击目标评估自然拿到正态度，不再电刚送闪的人。
      try {
        const zhuLog195 = (game && game._smartZhuHelp) || [];
        const zhuKey195 = keyOf(game.zhu);
        for (let zi195 = S217.cur.zhu; zi195 < zhuLog195.length; zi195++) {
          const zh195 = zhuLog195[zi195];
          const zp195 = normZhuKey195(zh195 && zh195.p);
          if (!zh195 || !zh195.p || zp195 === zhuKey195) continue;
          // 4.0.9（同遍身份认知）：不仅黄天给闪，所有“配合主公技”的公开帮主动作都按发生顺序入同一行为序列。
          // 这样同一遍扫描里，标甘夫人这类先配合主公技的人会先被 st 定成忠，后面孙亮弃牌时 side165 能认出她是已知忠，
          // 不会把「弃牌只打得到已定忠」误判成反；而本回合更晚才行动的人尚未扫描到，不会被当成事前已知。
          const h195 = typeof zh195.h === "number" ? zh195.h : 0;
          const u195 = typeof zh195.u === "number" ? zh195.u : 0;
          const ord195 = h195 > 0
            ? (h195 - 1) * 1000 + u195 - 0.5
            : Math.max(0, (zh195.r || 1) - 1) * 1000 + 0.5;
          pushExtra217({ a: zp195, t: zhuKey195, k: "help", ord: ord195 });
        }
        S217.cur.zhu = zhuLog195.length;
      } catch (x195acts) {
      }
      // 修194c：把实时伤害日志里的技能/无原牌伤害按真实发生顺序并入行为序列；
      // 同一轮同一发起人用牌打过同一目标的伤害已由 useCard 记 harm（含 AOE），不重复入账。
      try {
        const dmgLog194 = (game && game._smartDmgLog194) || [];
        for (let di194 = S217.cur.dmg; di194 < dmgLog194.length; di194++) {
          const de194 = dmgLog194[di194];
          if (!de194 || !de194.s || !de194.t || de194.s === de194.t || de194.s === zk151) continue;
          const rIdx194 = Math.max(0, (de194.h || 1) - 1);
          const baseOrd194 = typeof de194.ord === "number" ? de194.ord : rIdx194 * 1000 + 900;
          const ord194 = typeof de194.uc === "number" ? fixOrd194(de194.h, de194.uc, baseOrd194) : baseOrd194;
          const round194 = rounds151[rIdx194];
          let cardHit194 = false;
          for (const ue194 of (round194 && round194.useCard) || []) {
            if (!ue194 || !ue194.player || !ue194.card) continue;
            if (keyOf(ue194.player) !== de194.s) continue;
            for (const ut194 of ue194.targets || []) {
              if (ut194 && keyOf(ut194) === de194.t) { cardHit194 = true; break; }
            }
            if (cardHit194) break;
          }
          if (!cardHit194) pushExtra217({ a: de194.s, t: de194.t, k: "harm", ord: ord194 });
        }
        S217.cur.dmg = dmgLog194.length;
      } catch (x194dmg) {
      }
      // 修194b：技能控制/技能打人（骁果等不产生 useCard/damage 也会触发）并入行为序列；
      // 对主公/忠臣记 harmCtrl→anti，对已定反记 harmCtrl→pro。
      try {
        const shLog194 = (game && game._smartSkillHits) || [];
        const raw194 = (p194) => p194 && (p194.playerid || p194.name) || "";
        for (let si194 = S217.cur.sk; si194 < shLog194.length; si194++) {
          const sh194 = shLog194[si194];
          if (!sh194 || !sh194.s || !sh194.t || sh194.s === sh194.t) continue;
          let sp194 = null, tp194 = null;
          for (const p194 of all) {
            if (!p194) continue;
            if (!sp194 && raw194(p194) === sh194.s) sp194 = p194;
            if (!tp194 && raw194(p194) === sh194.t) tp194 = p194;
            if (sp194 && tp194) break;
          }
          if (!sp194 || !tp194) continue;
          // 4.0.1（局外视角）：不再用真实隐藏身份跳过「主忠互打」的数据，公开可见的技能打人一律进入行为序列，
          // 由 calcPlaced151 按公开/引擎推定身份决定方向。
          const aa194 = keyOf(sp194), tt194 = keyOf(tp194);
          if (!aa194 || !tt194 || aa194 === tt194 || aa194 === zk151) continue;
          const rr194 = Math.max(0, (sh194.r || 1) - 1);
          const baseOrd194s = typeof sh194.ord === "number" ? sh194.ord : rr194 * 1000 + 900;
          const ord194s = typeof sh194.uc === "number" ? fixOrd194(sh194.h || (rr194 + 1), sh194.uc, baseOrd194s) : baseOrd194s;
          let has194 = false;
          for (const ae194 of acts151) {
            if (!ae194 || ae194.a !== aa194 || ae194.t !== tt194) continue;
            if (Math.floor((ae194.ord || 0) / 1000) === Math.floor(ord194s / 1000) &&
              (ae194.k === "harm" || ae194.k === "harmCtrl")) { has194 = true; break; }
          }
          if (!has194) pushExtra217({ a: aa194, t: tt194, k: "harmCtrl", ord: ord194s });
        }
        S217.cur.sk = shLog194.length;
      } catch (x194sh) {
      }
      // 修211（用户口径）：技能夺牌（突袭/巧变/反馈/劫营/奇袭）也要进身份行为序列，按被夺者当时公开身份记方向：
      // 夺主公/已定忠→anti，夺已定反→pro；被夺者未定（没有出牌快照可算修207 前提，本身说明不了立场）→ 记中性。
      // 条目由 _smartTheftDir 提供（gain 配对修好后才会产生）。
      try {
        const th211 = game && game._smartTheftDir;
        if (th211 && th211.length) {
          for (let ti211 = S217.cur.th; ti211 < th211.length; ti211++) {
            const td211 = th211[ti211];
            if (!td211 || !td211.thiefKey || !td211.victimKey) continue;
            if (td211.thiefKey === td211.victimKey) continue;
            let dup211 = false;
            for (const x211 of acts151) if (x211 && x211._td211 === td211) { dup211 = true; break; }
            if (dup211) continue;
            pushExtra217({
              a: td211.thiefKey, t: td211.victimKey, k: "harmCtrl",
              ord: Math.max(0, (td211.round || 1) - 1) * 1000 + 0.15,
              ez207: null, tdZhuPro212: td211.zhuSkip ? 1 : 0, _td211: td211
            });
          }
        }
        S217.cur.th = th211 ? th211.length : 0;
      } catch (x211t) {
      }
      // 4.0.0（用户口径）：巧变等「移动场上的牌」——技能使用者 A 把 B 的装备/手牌移给 C：
      // 移装备/手牌 → A 对 C 的友好行为（help）；移判定牌到 C 的判定区 → A 对 C 的伤害行为（harmCtrl）。
      // 条目由 moveCard 结算收尾时落进账本的 kind="moveCard" 账目提供（actor=A，target=C，snap.from=B，snap.pos=j/e）。
      try {
        const mvLog400 = [];
        for (const em400 of (game && game._smartLedger) || []) {
          if (em400 && em400.kind === "moveCard" && em400.actor && em400.target) mvLog400.push(em400);
        }
        const fromMv400 = S217.cur.mv || 0;
        for (let mi400 = fromMv400; mi400 < mvLog400.length; mi400++) {
          const mm400 = mvLog400[mi400];
          if (!mm400 || mm400.actor === mm400.target) continue;
          let dup400 = false;
          for (const x400 of acts151) if (x400 && x400._mv400 === mm400) { dup400 = true; break; }
          if (dup400) continue;
          const isJudge400 = !!(mm400.snap && mm400.snap.pos === "j");
          const ord400 = Math.max(0, (mm400.round || 1) - 1) * 1000 + 0.16 + ((mm400.seq || mi400) % 700) * 0.0001;
          pushExtra217({
            a: mm400.actor, t: mm400.target,
            k: isJudge400 ? "harmCtrl" : "help",
            ord: ord400, _mv400: mm400,
          });
          try { get.smartBump(isJudge400 ? "moveCardJudge400" : "moveCardHelp400"); } catch (x400bm) { }
        }
        S217.cur.mv = mvLog400.length;
      } catch (x400mv) {
      }
      // 4.0.0（用户口径）：缔盟换牌按净得牌方归属——净得牌的是已定反贼 → 记鲁肃 anti（帮反）；
      // 净得牌的是主公/已定忠臣 → 记鲁肃 pro（帮主）；事发当场定格（snap.side），未定者不记、之后翻牌不回溯。
      try {
        const dmLog400 = [];
        for (const em400 of (game && game._smartLedger) || []) {
          if (em400 && em400.kind === "dimeng" && em400.actor && em400.target) dmLog400.push(em400);
        }
        const fromDm400 = S217.cur.dm || 0;
        for (let di400 = fromDm400; di400 < dmLog400.length; di400++) {
          const dm400 = dmLog400[di400];
          if (!dm400 || dm400.actor === dm400.target) continue;
          const dmSide400 = dm400.snap && dm400.snap.side;
          if (dmSide400 !== "M" && dmSide400 !== "F") continue;
          let dup400 = false;
          for (const x400 of acts151) if (x400 && x400._dm400 === dm400) { dup400 = true; break; }
          if (dup400) continue;
          const ord400 = Math.max(0, (dm400.round || 1) - 1) * 1000 + 0.17 + ((dm400.seq || di400) % 700) * 0.0001;
          pushExtra217({
            a: dm400.actor, t: dm400.target, k: "help",
            ord: ord400, helpSide400: dmSide400, _dm400: dm400,
          });
          try { get.smartBump(dmSide400 === "F" ? "dimengHelpFan400" : "dimengHelpMain400"); } catch (x400dbm) { }
        }
        S217.cur.dm = dmLog400.length;
      } catch (x400dm) {
      }
      // 修207：同一轮同一行动者打同一目标的伤害事件（ord＝轮*1000+900）没有出牌快照，
      // 沿用同轮那张牌的「打主效益 / 打目标效益」，避免伤害副本绕过修207 的前提又记成忠向。
      try {
        const snapByRound207 = {};
        for (const a207 of acts151) {
          if (!a207 || typeof a207.ez207 === "undefined") continue;
          if (a207.k !== "harm" && a207.k !== "harmCtrl") continue;
          snapByRound207[a207.a + "|" + a207.t + "|" + Math.floor((a207.ord || 0) / 1000)] = a207;
        }
        for (const a207 of acts151) {
          if (!a207 || typeof a207.ez207 !== "undefined") continue;
          if (a207.k !== "harm" && a207.k !== "harmCtrl") continue;
          const m207 = snapByRound207[a207.a + "|" + a207.t + "|" + Math.floor((a207.ord || 0) / 1000)];
          if (m207) { a207.ez207 = m207.ez207; a207.et207 = m207.et207; }
        }
      } catch (x207p) {
      }
      acts151.sort((x152, y152) => (x152.ord || 0) - (y152.ord || 0));
    } catch (x151) {
    }
    // 修165：缓存规则升级（打未定前提/流离/非回合伤害），旧局缓存整体作废一次后按新口径重算。
    if (game && game._smartActDir165 !== 165) {
      game._smartActDir165 = 165;
      game._smartActDir151 = {};
    }
    // 修176（用户口径）：任何行为一律不回溯。旧缓存清一次后，新局每条行为在首次出现时按当时身份定格，此后永不改判；
    // 逆转/内奸候选只比较同一个发起人自己的行为序列。
    if (game && game._smartActDir176 !== 176) {
      game._smartActDir176 = 176;
      game._smartActDir151 = {};
    }
    // 修177/178/179（用户口径）：行动者回合开始时身份未定，且主忠方（忠臣配额+内奸配额）或反贼方只差 1 人就满额时，
    // 本回合针对未知身份者的行为不记录，只记录对已知身份人员的行为。缓存版本升一次，旧缓存按新口径重算。
    if (game && game._smartActDir177 !== 177) {
      game._smartActDir177 = 177;
      game._smartActDir151 = {};
    }
    if (game && game._smartActDir178 !== 178) {
      game._smartActDir178 = 178;
      game._smartActDir151 = {};
    }
    if (game && game._smartActDir179 !== 179) {
      game._smartActDir179 = 179;
      game._smartActDir151 = {};
    }
    // 修181：顺/拆改按实际失去牌的区域记账，铁索改按使用瞬间的连环状态记意图；清一次旧缓存重算。
    if (game && game._smartActDir181 !== 181) {
      game._smartActDir181 = 181;
      game._smartActDir151 = {};
    }
    // 修183：H55 旧账本不再回收状态机判为 none 的未知目标伤害；缺可达目标快照时也不默认记忠。旧缓存清一次重算。
    if (game && game._smartActDir183 !== 183) {
      game._smartActDir183 = 183;
      game._smartActDir151 = {};
    }
    // 修191：H55 旧账本对 harmCtrl/桃/帮拆判定区同样不再回收状态机判为 none 的旧行为；
    // 状态机改为首次定格；好施变体计入帮主证据。旧缓存清一次重算。
    if (game && game._smartActDir184 !== 184) {
      game._smartActDir184 = 184;
      game._smartActDir151 = {};
      game._smartIdEng = null;
    }
    // 修193：节命给牌入 help 行为、送闪配合首次定性 help，清一次旧行为缓存重算。
    if (game && game._smartActDir193 !== 193) {
      game._smartActDir193 = 193;
      game._smartActDir151 = {};
      game._smartIdEng = null;
    }
    // 修195/200/201/205/206/207/208/209/210/211/212/213/214：身份简化后同步守卫到214（修214：用出去的借刀杀人入行为序列：C 已定按想杀 C、C 未定按想抢被借刀人 B 武器），旧缓存清一次按新口径重放并定格。
    // 4.0.1 升级到 402：同一遍状态机 side165（alt/弃牌也看同遍刚定的身份）、快照缺失不再默认记忠、
    // 清除真实身份跳过与私有知情记证，旧缓存清一次按新口径重算定格。
    // 4.0.8 升级到 409：【鞬出】弃目标牌按掣政同口径入身份行为账本，旧缓存/快照清一次重算。
    // 4.0.9 升级到 410：去掉 _smartSkillHits 旧 anti 重复累加（统一 harmCtrl 定方向）、
    // 补【溃诛】摸牌 help 入账、修弃牌方向同遍已知身份/事发轮次，旧缓存与快照清一次重算定格。
    if (game && game._smartActDir195 !== 410) {
      game._smartActDir195 = 410;
      game._smartActDir151 = {};
      game._smartIdEng = null;
      game._smartCurrentNei201 = null;
      game._smartIdInferred401 = null;
      game._smartIdSnap217 = null;
      game._smartHist = null;
      game._smartHist217Fold = null;
      game._smartTheftDir = [];
      game._smartKuizhuHelp409 = [];
      game._smartKuizhuKeys409 = {};
    }
    const turnQuota177 = (game && game._smartTurnQuotaSnap) || {};
    const quotaSnapOfOrd177 = (ord) => {
      try { return turnQuota177[Math.floor((ord || 0) / 1000) + 1] || null; } catch (x177a) { return null; }
    };
    const skipUnknown177 = (a) => {
      if (!a || a.t === zk151) return false;
      const sq177 = quotaSnapOfOrd177(a.ord);
      if (!sq177 || !sq177.skipUnknown) return false;
      return !(sq177.known && Object.prototype.hasOwnProperty.call(sq177.known, a.t));
    };
    // 修162（用户口径）：允许新行为先写缓存，但每次出现新行为时重新迭代身份并把新行为的缓存更新到最终方向；
    // 旧行为（已在缓存里的 key）只读缓存，不因后来有人死亡翻牌回溯改判。
    const cachePre162 = game && (game._smartActDir151 || (game._smartActDir151 = {}));
    const newActs162 = {};
    for (const a162 of acts151) {
      if (!a162 || !a162.a || !a162.t || a162.a === zk151) continue;
      const k162 = (a162.k || "") + "|" + a162.a + "|" + a162.t + "|" + (a162.ord || 0);
      if (!Object.prototype.hasOwnProperty.call(cachePre162, k162)) newActs162[k162] = 1;
    }
    const hasNewAct163 = Object.keys(newActs162).length > 0;
    const calcPlaced151 = (labNow) => {
      const st = {};
      // 4.0.1（用户口径·局外视角）：判断目标属于哪一侧，统一按「事发当时所有公开可见信息」：
      // ①labNow 里来自公开身份或上一轮已确认的推定身份；②同一遍状态机 st 里刚刚由更早行为推出来的
      // anti/pro（只向后生效，不回溯改旧缓存）。不再只看初始 labNow 而漏掉同一遍刚表过态的人。
      const side165 = (kk) => {
        if (!kk) return "";
        if (kk === zk151) return "zhu";
        const l0 = labNow[kk] || "";
        if (l0 === "zhu" || l0 === "zhong" || l0 === "fan" || l0 === "nei") return l0;
        const s0 = st[kk];
        if (s0 && s0.placed === "anti" && s0.last === "anti") return "fan";
        if (s0 && s0.placed === "pro" && s0.last === "pro") return "zhong";
        return l0;
      };
      // 修153：一次弃牌是一个整体动作——只有「弃掉能打的牌，其可及目标全在同一侧」时才表态；
      // 可及范围内敌我两边都有（如无距离限制的决斗）说明不了方向，整条不算证据。
      // 4.0.1：弃牌方向改为主循环走到这组 disc 时懒计算，用 side165 看同一遍更早行为推出来的身份。
      const discRes153 = {};
      const discInfo153 = (g) => {
        if (!g) return null;
        if (Object.prototype.hasOwnProperty.call(discRes153, g)) return discRes153[g];
        let owner = null, anyEligible = false, cls = null, known = false;
        for (const a153 of acts151) {
          if (!a153 || a153.k !== "disc" || !a153.g || a153.g !== g) continue;
          if (skipUnknown177(a153)) continue;
          anyEligible = true;
          if (!owner) owner = a153.a;
          const lt153 = side165(a153.t);
          if (lt153 !== "zhu" && lt153 !== "zhong" && lt153 !== "fan") continue;
          known = true;
          const c153 = (lt153 === "zhu" || lt153 === "zhong") ? "pro" : "anti";
          cls = !cls ? c153 : (cls === c153 ? c153 : "mixed");
        }
        const res = { owner, anyEligible, cls: anyEligible ? (cls || (known ? null : "half")) : null, applied: false };
        discRes153[g] = res;
        return res;
      };
      // 修162：新行为（newActs162）每轮迭代都重算并覆盖缓存，最终轮的值即收敛后的方向；
      // 旧行为（非 newActs162）只读缓存，不回溯重算。
      // 修176（用户口径）：去掉修163「有新行为就全部重算」——旧行为不管场上出现多少新动作都只读首次写下的缓存。
      // 修191b：连新行为也首次评估即定格，后续迭代只读缓存；初始 lab 已带上上一轮已确认身份，
      // 所以不再出现“同一批新行为里，后来的行为把前面的行为翻案”的回溯。
      // 同时按用户口径：伤害牌（杀/决斗/火攻等）没用在主身上、而打在身份未定的人身上 → 记忠向（pro）。
      const cache158 = game && (game._smartActDir151 || (game._smartActDir151 = {}));
      for (const a of acts151) {
        if (!a || !a.a || !a.t) continue;
        if (a.a === zk151) continue;
        const actKey158 = (a.k || "") + "|" + a.a + "|" + a.t + "|" + (a.ord || 0);
        // 修177：回合开始已有某方差 1 人满额 → 对未知身份者的行为整条不记（缓存 none）。
        if (skipUnknown177(a)) {
          if (cache158) cache158[actKey158] = "none";
          continue;
        }
        // 修214（用户口径）：用出去的借刀杀人——被杀目标 C 已定性就按「想杀 C」算（落点 C）；
        // C 还没定性就按「想抢被借刀人 B 的武器」算（落点 B）。
        let tUse214 = a.t;
        if (a.jd214 && a.jb && a.jb.length) {
          const ck214 = side165(tUse214);
          if (ck214 !== "zhu" && ck214 !== "zhong" && ck214 !== "fan") tUse214 = a.jb[0];
        }
        let lt = side165(tUse214);
        let cls = null;
        let cached158 = false;
        // 修191b：所有行为首次评估即定格，迭代内也只读缓存，不再把新行为反复按后来的 lab 重判。
        // 修200（用户口径）：禁止事后重算。行为只按发生时的公开信息首次评估并定格；
        // 目标之后翻牌不回头改判旧 tao 的 none，删除修199的“tao none 翻牌后重评”分支。
        if (cache158 && Object.prototype.hasOwnProperty.call(cache158, actKey158)) {
          const cv158 = cache158[actKey158];
          cached158 = true;
          cls = (cv158 === "pro" || cv158 === "anti") ? cv158 : null;
        } else if (a.k === "harm" || a.k === "harmCtrl" || a.k === "tieLock") {
          if (lt === "zhu" || lt === "zhong") cls = "anti";
          else if (lt === "fan") cls = "pro";
          else if (lt === "" && (a.k === "harm" || a.k === "harmCtrl")) {
            // 修205（用户口径）：打未定默认记忠（没打主、打未定＝忠向），不再要求"必须能打主忠"，
            // 也不再因没有可达快照就整条 none——否则孙尚香这类"全程打未定"的忠会永远落在未定。
            // 只有当时"只能打到已知反、打不到主忠"才记反。
            let canM165 = false, canF165 = false;
            if (a.alt) {
              for (const ak165 of a.alt) {
                const lk165 = side165(ak165);
                if (lk165 === "zhu" || lk165 === "zhong") canM165 = true;
                else if (lk165 === "fan") canF165 = true;
              }
            }
            // 4.0.1（用户口径·局外视角）：只要当时有已定反可以打，却转头去打未定者，外人看到的就是“不打反、打未定”＝表反。
            // 即使主公也在可打范围里，也优先按“放着已定反不打”记 anti，不再要求 !canM165。
            if (canF165) {
              cls = "anti";
              try { get.smartBump("hitUnknownAnti165"); } catch (x165g) { }
            } else {
              // 修207（用户口径）：打未定记忠加前提——当时「打主公的效益」要高于「打这个未定目标的效益」，
              // 才说明他是放着更赚的主公不打、转去打未定＝忠向；反过来（如主公是曹丕，反贼打他收益低过打未知）
              // 或当时根本打不到主公，这一手说明不了立场，不记方向（中性）。
              // 修209/210（用户口径）：上面两个效益值一律按局外视角的公共刻度算（effZhu/effTgt 在出牌瞬间由
              // get.smartPubAtt210 按当前公开身份给刻度：主/已定忠 −8、已定反 +4.5、已定内/未定 0，
              // 不借真实反贼玩家、也不用出牌者本人态度表）：别人觉得「你是因为打主不划算才去打的未定」→ 不记忠向。
              if (a.tdZhuPro212) {
                // 修212（用户口径）：突袭发动当时主公手里有牌、本是可以偷的合法目标，却跳过主公去偷未定者
                // ＝放着主不打，按忠向记（不需要再比效益，偷一张牌本身价值相同，偷主更亏主忠）。
                cls = "pro";
                try { get.smartBump("theftZhuSkip212"); } catch (x212p) { }
              } else {
                let proOk207 = false;
                if (typeof a.ez207 === "number") {
                  proOk207 = (typeof a.et207 === "number") && (a.ez207 > a.et207);
                } else {
                  // 修207/4.0.1：快照缺失（undefined）或当时打不到主公（null）都不能默认记忠，一律按中性。
                  proOk207 = false;
                }
                if (proOk207) {
                  cls = "pro";
                  try { get.smartBump("hitUnknownPro158"); } catch (x158p) { }
                } else {
                  cls = null;
                  try { get.smartBump("hitUnknownNeutral207"); } catch (x158n) { }
                }
              }
            }
          }
        } else if (a.k === "tao" || a.k === "help" || a.k === "tieUnlock") {
          if (a.helpSide400 === "F") cls = "anti";
          else if (a.helpSide400 === "M") cls = "pro";
          else if (lt === "zhu" || lt === "zhong") cls = "pro";
          else if (lt === "fan") cls = "anti";
        } else if (a.k === "disc") {
          const dr153 = discInfo153(a.g);
          if (dr153 && !dr153.applied) {
            dr153.applied = true;
            if (dr153.anyEligible && dr153.cls === "mixed") {
              // 修171（用户口径）：同一次弃牌可打忠也可打反 → dual 内奸候选，不写 good/bad，不增加逆转次数。
              const sMix = st[dr153.owner] || (st[dr153.owner] = { last: null, placed: "", rev: 0 });
              sMix.mixedDual = 1;
              try { get.smartBump("discDirMixed153"); } catch (x153m) { }
            } else if (dr153.anyEligible && dr153.cls === "half") {
              // 修171（七条规则3）：目标全未定 → 弃进攻牌记 0.5 分忠倾向，凑够 1 分才用于定性。
              const sHalf = st[dr153.owner] || (st[dr153.owner] = { last: null, placed: "", rev: 0 });
              sHalf.halfGood = (sHalf.halfGood || 0) + 0.5;
              try { get.smartBump("discDirHalf153"); } catch (x153h) { }
            } else if (dr153.cls === "pro" || dr153.cls === "anti") {
              try { get.smartBump("discDirOneSide153"); } catch (x153s) { }
            }
          }
          if (dr153 && (dr153.cls === "pro" || dr153.cls === "anti")) cls = dr153.cls;
        }
        // 修191b：所有行为首次评估即写入最终缓存，后续迭代/后续新行为都不得改写。
        if (!cached158 && cache158) cache158[actKey158] = cls || "none";
        if (!cls) continue;
        const s = st[a.a] || (st[a.a] = { last: null, placed: "", rev: 0 });
        // 修201（用户口径）：忠/反只看最后一条有效方向行为；与上一条方向不同才 rev++，不再产生永久双面。
        if (!s.last) { s.last = cls; s.placed = cls; }
        else {
          if (cls !== s.last) {
            s.rev = (s.rev || 0) + 1;
            try { get.smartBump("attRev166"); } catch (x166) { }
          }
          s.selected = 1;
          s.placed = cls;
          s.last = cls;
        }
      }
      return st;
    };
    let placedFinal151 = {};
    let ev = {};
    // 修217阶段6.3b（用户口径 A）：只走单遍结算，不再"整场重算三遍"。
    // 旧逻辑 iter=1 时就用最新身份表回头重算所有人对旧行为的证据（打暗反翻牌后补记忠向等），属回溯；
    // 现在只保留第 1 遍：每条行为按发生那一刻的公开/已定信息（lab 初始值 + cache158 首次定格）判一次即冻结，永不回头。
    for (let iter55 = 0; iter55 < 1; iter55++) {
      ev = {};
      // 修183：状态机已判为 none 的伤害行为（例如打未知且主忠/反两边都够得着），
      // 旧账本 H55 不能等目标后来被定成反/忠后再把它算成“打反/打忠”，否则会绕过不回溯和不记规则。
      // 修191a：修183 只跳了 harm，漏了 harmCtrl（顺/拆等）以及桃、帮拆判定区；
      // 所有缓存为 none 的旧行为都要从对应旧账本里等量扣除，否则会按目标后来身份回溯入账。
      const skipH55 = {}, skipT55 = {}, skipJ55 = {};
      const cacheNow151 = game && game._smartActDir151;
      if (cacheNow151) {
        for (const a of acts151) {
          if (!a || !a.a || !a.t) continue;
          const ak = (a.k || "") + "|" + a.a + "|" + a.t + "|" + (a.ord || 0);
          if (cacheNow151[ak] !== "none") continue;
          const pk = a.a + "|" + a.t;
          if (a.k === "harm" || a.k === "harmCtrl") skipH55[pk] = (skipH55[pk] || 0) + 1;
          else if (a.k === "tao") skipT55[pk] = (skipT55[pk] || 0) + 1;
          else if (a.k === "help") skipJ55[pk] = (skipJ55[pk] || 0) + 1;
        }
      }
      for (const p of all) {
        if (!p) continue;
        const k = keyOf(p);
        if (role[k]) continue;
        const e = ev[k] = { good: 0, bad: 0, goodWhy: [], badWhy: [] };
        const b0 = base[k] || { good: 0, bad: 0 };
        if (b0.bad > 0) {
          e.bad += b0.bad;
          e.badWhy.push("打主公" + b0.bad);
        }
        if (b0.helpF > 0) {
          e.bad += b0.helpF;
          e.badWhy.push("给反送牌" + b0.helpF);
        }
        if (b0.refuseM > 0) {
          e.bad += b0.refuseM;
          e.badWhy.push("拒不帮主" + b0.refuseM);
        }
        if (b0.refuseF > 0) {
          e.good += b0.refuseF;
          e.goodWhy.push("拒不帮反" + b0.refuseF);
        }
        if (b0.good > 0) {
          e.good += b0.good;
          e.goodWhy.push("帮主公" + b0.good);
        }
        for (const t of all) {
          if (!t || t === p) continue;
          const tk = keyOf(t);
          const lt = lab[tk];
          if (!lt || lt === "zhu") continue;
          let h = (H55[k] && H55[k][tk]) || 0;
          const hSkip = skipH55[k + "|" + tk] || 0;
          if (hSkip > 0) h = Math.max(0, h - hSkip);
          let ta = (T55[k] && T55[k][tk]) || 0;
          const taSkip = skipT55[k + "|" + tk] || 0;
          if (taSkip > 0) ta = Math.max(0, ta - taSkip);
          if (h > 0) {
            if (lt === "zhong") {
              e.bad += h;
              e.badWhy.push("打忠" + h);
            } else if (lt === "fan") {
              // 修152g（用户口径）：打反记忠算 1 条证据（不再折半）
              e.good += h;
              e.goodWhy.push("打反" + h);
            } else if (lt === "nei") {
              e.bad += h * 0.5;
              e.badWhy.push("打内" + h);
            }
          }
          if (ta > 0) {
            if (lt === "zhong") {
              e.good += ta;
              e.goodWhy.push("桃给忠" + ta);
            } else if (lt === "fan") {
              e.bad += ta;
              e.badWhy.push("桃给反" + ta);
            }
          }
          // 修119：帮已分出来的忠清判定区＝忠，帮反清＝反（口径②"有益就一边"）。
          let jh19 = helpJudge(p, t);
          const jhSkip = skipJ55[k + "|" + tk] || 0;
          if (jhSkip > 0) jh19 = Math.max(0, jh19 - jhSkip);
          if (jh19 > 0) {
            if (lt === "zhong") {
              e.good += jh19;
              e.goodWhy.push("帮忠拆判定区" + jh19);
            } else if (lt === "fan") {
              // 修152g（用户口径）：帮反拆判定区记反 1 条证据
              e.bad += jh19;
              e.badWhy.push("帮反拆判定区" + jh19);
            }
          }
        }
        let hf = 0;
        try {
          const st = get.smartTraitorParts(p);
          hf = (st && st.helpF) || 0;
        } catch (x) {
          hf = 0;
        }
        if (hf > 0) {
          e.bad += hf;
          e.badWhy.push("给反送牌" + hf);
        }
        // 修154：铁索连环不再按「铁索连不明」记 0.5 分，统一进 151a 状态机按 1 条证据算。
        try {
          const tt = p.storage && p.storage.smartToss;
          if (tt && tt.pts > 0 && /弃攻击牌不打人|有杀不出/.test(tt.reason || "")) {
            e.good += 0.5;
            e.goodWhy.push("能打不打弃牌");
          }
        } catch (x) {
        }
        // 修171：有杀不出只登记「明牌杀」（别人看得见的杀），每回合最多 0.5 分忠倾向。
        try {
          const ih = p.storage && p.storage.smartIdleHalf;
          let hn = 0;
          if (ih) hn = Array.isArray(ih.turns) ? ih.turns.length : (ih.n || 0);
          if (hn > 0) {
            e.good += 0.5 * hn;
            e.goodWhy.push("有杀不出(明牌)" + hn);
          }
        } catch (x171i) {
        }
        // 3.0.57（口径①）：技能夺牌也算"直接行动"。巧变/突袭/反馈/劫营/奇袭 不出牌、不进 useCard，
        // 张郃 第1轮巧变连抢主公两张、账本记了 dirMain=1，但引擎的 H55 里一条都没有，
        // 他成了全场待定 → 反贼「反配额满转敌」把他按 −3.2 打（r20261213-222749 三家反围杀张郃）。
        try {
          for (const td of game._smartTheftDir || []) {
            if (!td || !td.thiefKey || td.thiefKey !== k) continue;
            if (td.vSide === "M") {
              e.bad += 1;
              e.badWhy.push("夺主忠牌" + (td.skill || ""));
            } else if (td.vSide === "F") {
              e.good += 0.5;
              e.goodWhy.push("夺反牌" + (td.skill || ""));
            }
          }
        } catch (x) {
        }
        // 3.0.56（口径③）：主公够得着却不打、把攻击牌扔掉——全桌看得见的「反向判别＝忠」。
        // 姜维第1轮弃火攻+顺手牵羊、一次没碰主公，黄月英却因为「身份未明」被 −6 缓手闸门挡住不出杀。
        try {
          const tm = p.storage && p.storage.smartTossMain;
          if (tm && tm.hits > 0) {
            const tmPts = Math.min(3, tm.hits);
            e.good += tmPts;
            e.goodWhy.push("主公够得着却弃攻击牌" + tmPts);
          }
        } catch (x) {
        }
      }
      // 修151a：用「最新一条行为」状态机覆盖累计得分，再走原有名额分流。
      // 修152f（用户口径）：只有状态机里真有记录的人才覆盖；没记录的人保留旧引擎累计证据
      //（技能送牌「好施/仁德」、弃牌定案等），不再被清零成 0.00。
      try {
        const st151 = calcPlaced151(lab);
        placedFinal151 = st151;
        const rev166m = {};
        for (const p166 of all) if (p166) rev166m[keyOf(p166)] = 0;
        for (const kk166 in st151) {
          if (st151[kk166]) rev166m[kk166] = st151[kk166].rev || 0;
        }
        // 修166（用户口径）：全局记忆每个人的态度逆转次数，供内奸嫌疑排位读取。
        game._smartAttRev166 = rev166m;
        for (const k in ev) {
          if (role[k]) continue;
          const s151 = st151[k];
          if (!s151) continue;
          const pl151 = s151 ? s151.placed : "";
          const e151 = ev[k];
          if (!e151) continue;
          if (pl151 === "pro") { e151.bad = 0; e151.good = Math.max(1, e151.good || 0); }
          else if (pl151 === "anti") { e151.good = 0; e151.bad = Math.max(2, e151.bad || 0); }
          else if (pl151 === "dual") { e151.good = 1; e151.bad = 1; }
          if (s151.halfGood > 0) {
            e151.good += s151.halfGood;
            e151.goodWhy.push("弃进攻牌未定半分" + s151.halfGood);
          }
        }
      } catch (x151c) {
      }
      const nl = {};
      for (const k in lab) nl[k] = lab[k];
      for (const k in ev) {
        const e = ev[k];
        nl[k] = e.bad >= 1 && e.good >= 1 ? "" : e.bad >= 2 ? "fan" : e.good >= 1 ? "zhong" : "";
      }
      lab = nl;
    }
    const plan = get.smartIdPlan();
    const st201 = placedFinal151 || {};
    let nei = null;
    let neiDeadPublic201 = false;
    try {
      neiDeadPublic201 = typeof get.smartNeiDeadPublic151 === "function" ? !!get.smartNeiDeadPublic151() : (preNei > 0);
    } catch (e201d) {
      neiDeadPublic201 = preNei > 0;
    }
    const formerNeiKeys401 = {};
    if (!neiDeadPublic201 && plan.nei > 0) {
      const rev201Of = (kk) => (st201[kk] && st201[kk].rev) || 0;
      const find201 = (kk) => {
        for (const pp of all) if (pp && keyOf(pp) === kk) return pp;
        return null;
      };
      let cur = null;
      try { cur = game._smartCurrentNei201 || null; } catch (e201c) { cur = null; }
      if (cur && cur.key) {
        const cp = find201(cur.key);
        const curAlive = !!(cp && (typeof cp.isAlive !== "function" || cp.isAlive()));
        // 修204：role 里已有的 "nei"（公开身份）不算冲突，不能把当前内奸清空。
        if (!cp || !curAlive || (role[cur.key] && role[cur.key] !== "nei")) cur = null;
      }
      if (!cur) {
        // 修204：存活且已公开身份的内奸直接作为当前内奸，不要求逆转次数 >=1。
        for (const pp of all) {
          if (!pp || pp === game.zhu || pp.identity === "zhu" || pp.identity !== "nei") continue;
          if (typeof pp.isAlive === "function" && !pp.isAlive()) continue;
          let shown204 = false;
          try { shown204 = !!pp.identityShown; } catch (e204s) { shown204 = false; }
          if (shown204) { cur = { key: keyOf(pp), rev: rev201Of(keyOf(pp)) }; break; }
        }
      }
      if (!cur) {
        let best = null, bestRev = 0;
        for (const pp of all) {
          if (!pp || pp === game.zhu || pp.identity === "zhu") continue;
          if (typeof pp.isAlive === "function" && !pp.isAlive()) continue;
          const kk = keyOf(pp);
          if (role[kk] && role[kk] !== "nei") continue;
          const rv = rev201Of(kk);
          if (rv >= 1 && rv > bestRev) { best = pp; bestRev = rv; }
        }
        if (best) cur = { key: keyOf(best), rev: bestRev };
      }
      if (cur && cur.key) {
        let curRev = rev201Of(cur.key);
        let cand = null, candRev = curRev;
        for (const pp of all) {
          if (!pp || pp === game.zhu || pp.identity === "zhu") continue;
          if (typeof pp.isAlive === "function" && !pp.isAlive()) continue;
          const kk = keyOf(pp);
          if (role[kk] && role[kk] !== "nei") continue;
          if (kk === cur.key) continue;
          const rv = rev201Of(kk);
          if (rv >= 1 && rv > candRev) { cand = pp; candRev = rv; }
        }
        if (cand) {
          try { if (cur && cur.key) formerNeiKeys401[cur.key] = 1; } catch (e401f) { }
          cur = { key: keyOf(cand), rev: candRev };
        }
        const cpNow = find201(cur.key);
        if (cpNow) {
          cur.rev = rev201Of(cur.key);
          nei = cpNow;
          game._smartCurrentNei201 = { key: keyOf(cpNow), rev: cur.rev };
        } else {
          game._smartCurrentNei201 = null;
        }
      } else {
        game._smartCurrentNei201 = null;
      }
    } else {
      try { game._smartCurrentNei201 = null; } catch (e201n) { }
      nei = null;
    }
    const last151 = {};
    for (const kk151 in placedFinal151) {
      if (placedFinal151[kk151] && placedFinal151[kk151].last) last151[kk151] = placedFinal151[kk151].last;
    }
    const rev166 = {};
    for (const kk166 in placedFinal151) {
      if (placedFinal151[kk166]) rev166[kk166] = placedFinal151[kk166].rev || 0;
    }
    // 4.0.0（用户口径）：身份引擎 role 判定分两阶段——
    // ① 初次由「未定→确定」：只看自己的 good/bad 证据（helpM/helpF、拒不帮主/拒不帮反也分别折进 good/bad）、
    //    单遍行为状态机 acts151/calcPlaced151 的 placed 覆盖（bad>=2→fan，good>=1→zhong，双证→继续未定）；
    // ② 一旦已有引擎推定身份：之后每次行动结算 anti/pro 后取大者为当前推定身份（pro>anti→忠，anti>=pro→反，含并列）；
    //    pro/anti 都为 0 且没新证据时保留原推断。
    // 内奸仍按 rev 最高逻辑；被换下的前内奸按自己的 pro/anti 取大者重定身份（写回持久推断表），
    // 推定内奸公开后实际不是内奸时，现有内奸段已将其清掉并重新在存活者里取 rev 最大者。
    let cachePA401 = null;
    try { cachePA401 = get.smartHistoryCache(); } catch (x401c) { cachePA401 = null; }
    const proMap401 = (cachePA401 && cachePA401.pro) || {};
    const antiMap401 = (cachePA401 && cachePA401.anti) || {};
    const legacyKey401 = (pp) => String(pp && pp.playerid != null ? pp.playerid : (pp && pp.name ? pp.name : "?"));
    const paScore401 = (pp) => {
      const lk = legacyKey401(pp);
      return { pro: Number(proMap401[lk]) || 0, anti: Number(antiMap401[lk]) || 0 };
    };
    const paRole401 = (pp, fallback) => {
      const s = paScore401(pp);
      if (s.pro === 0 && s.anti === 0) return fallback || null;
      if (s.anti >= s.pro) return "fan";
      return "zhong";
    };
    const initRole401 = (kk) => {
      const e0 = ev && ev[kk];
      let g = 0, b = 0;
      if (e0) { g = Number(e0.good) || 0; b = Number(e0.bad) || 0; }
      if (b >= 1 && g >= 1) return null;
      if (b >= 2) return "fan";
      if (g >= 1) return "zhong";
      return null;
    };
    const prevInferred401 = {};
    try {
      const pmOld401 = game && game._smartIdInferred401;
      if (pmOld401) {
        for (const pkOld401 in pmOld401) {
          if (pmOld401[pkOld401] === "zhong" || pmOld401[pkOld401] === "fan") prevInferred401[pkOld401] = pmOld401[pkOld401];
        }
      }
    } catch (x401p) { }
    const inferredNew401 = {};
    const neiKey401 = nei ? keyOf(nei) : null;
    for (const pp of all) {
      if (!pp) continue;
      const kk = keyOf(pp);
      // 公开身份（主公 / 亮明 / 阵亡翻牌）固定优先，不写进推定表。
      if (role[kk]) continue;
      if (neiKey401 && kk === neiKey401) {
        role[kk] = "nei";
        continue;
      }
      let nextRole = null;
      if (formerNeiKeys401[kk]) {
        const s201 = st201[kk];
        const lastFrom201 = s201 && s201.last === "pro" ? "zhong" : s201 && s201.last === "anti" ? "fan" : null;
        nextRole = paRole401(pp, prevInferred401[kk] || initRole401(kk) || lastFrom201 || null);
      } else if (prevInferred401[kk]) {
        nextRole = paRole401(pp, prevInferred401[kk]);
      } else {
        nextRole = initRole401(kk);
      }
      if (nextRole === "zhong" || nextRole === "fan") {
        role[kk] = nextRole;
        inferredNew401[kk] = nextRole;
      } else {
        delete role[kk];
      }
    }
    try { if (game) game._smartIdInferred401 = inferredNew401; } catch (x401s) { }
    const neiSuspects151 = nei ? [keyOf(nei)] : [];
    const out = { ver, role, ev, nei, plan, neiSuspects: neiSuspects151, last151, rev166 };

    game._smartIdEng = out;
    return out;
  }
  /** 新引擎给出的身份（zhu/zhong/fan/nei），推不出来返回 null（待定）。 */
  smartIdRoleOf(p) {
    if (!p) return null;
    try {
      const e = get.smartIdEngine();
      if (!e || !e.role) return null;
      return e.role[get.smartIdKey(p)] || null;
    } catch (x) {
      return null;
    }
  }
  /**
   * 修210（用户口径）：身份行为记录用的「局外公共刻度」——不需要找一个真实的反贼玩家来套，直接按当前公开信息给刻度：
   * 反方视角下，主公 / 已定忠＝敌方（−8），已定反＝友方（+4.5），已定内 / 未定＝中性（0）；自己对自己＝1。
   * 只在 get._smartPubScale210 === true 的测量窗口内由 get.attitude 调用，其它任何地方不生效。
   */
  smartPubAtt210(from, to) {
    if (!to) return 0;
    if (from === to) return 1;
    try {
      if (game && game.zhu && to === game.zhu) return -8;
      // 优先读测量前拍好的公开身份快照，避免测量窗口内再回头去算身份引擎（防止重入）。
      const snap = get._smartPubRoles210;
      let r = null;
      if (snap) r = snap[get.smartIdKey(to)] || null;
      else r = get.smartIdRoleOf(to);
      if (r === "zhong" || r === "mingzhong") return -8;
      if (r === "fan") return 4.5;
    } catch (e210) {
    }
    return 0;
  }
  /** 新引擎的态度锚点：主忠视角 fan −8 / zhong +4.5 / nei −3.2，反贼视角翻转。 */
  smartIdAnchor(from, to) {
    if (lib.smartAI === false || !from || !to || from === to || !game || !game.zhu) return null;
    if (to === game.zhu) return null;
    const side = get.smartSideOf(from);
    if (side !== "M" && side !== "F") return null;
    const role = get.smartIdRoleOf(to);
    // 修201（用户口径）：取消双面/内奸嫌疑名单强制锚点，role 只认引擎按最后一条行为 + 唯一当前内奸给出的结果。
    if (role !== "fan" && role !== "zhong" && role !== "nei") return null;
    get.smartBump("idEngine");
    // 修147：送闪配合豁免过的伤害，不能反过来定成「反」。
    // 修133 只把 bad 削到 0，身份引擎照样按旧证据给 −4 / −8 / −5：用户实测里郭嘉 4 次送闪配合
    // 全部被识别（送技能豁免 87 次），张角对他还是 −4.00 / −8.00 / −5.50，第 3 轮还顺手牵羊了他。
    // 这里补一层闸门：这个人的负面证据全部来自被豁免的送闪配合时，主忠视角不下负锚点（返回 0，交给 base）。
    if (side === "M") {
      try {
        const kk147 = (to && (to.playerid || to.name)) || "?";
        const gift147 = (game._smartGift146 && game._smartGift146[kk147]) || 0;
        if (gift147 > 0) {
          let bad147 = 0;
          try {
            const eng147 = get.smartIdEngine();
            const ev147 = eng147 && eng147.ev && eng147.ev[get.smartIdKey(to)];
            bad147 = ev147 ? (ev147.bad || 0) : 0;
          } catch (e147) {
            bad147 = 0;
          }
          if (bad147 - gift147 <= 0.001) {
            try { get.smartBump("giftAnchor147"); } catch (e147) {
            }
            return 0;
          }
        }
      } catch (e147) {
      }
    }
    // 内奸不锁死：反没清完之前谁都不主动压内（用户口径「反清前不压内」「没有明确内就小打」），
    // 定成中立 0，让「有敌人不打路人」那条闸门替他挡刀；反清完后没有敌人，0 分目标才会被小打。
    // 例外：他正在实打实地打我方，那就按敌人还手（「当前内是打己方的就可以打内」）。
    if (role === "nei") {
      // 修201：角色已经按最后一条行为与唯一当前内奸定性，这里只按当前 role 给态度，不再做双面/嫌疑判断。
      // 修171f（用户口径）：主忠对内奸/内奸嫌疑的态度加入局势因素——反占优时内是暂时盟友（拉正），
      // 均势轻度提防，主忠明显占优才按威胁压制（−3.2）。反贼视角仍为 0。
      if (side === "F") return 0;
      if (side === "M") {
        let fans165 = 99;
        try { fans165 = get.smartFansLeft(from); } catch (e165f) { fans165 = 99; }
        if (fans165 > 0) {
          let sit171 = 0;
          try { sit171 = get.smartSituation(from) || 0; } catch (e171s) { sit171 = 0; }
          let att171 = -1.2 - sit171 * 2.0;
          att171 = Math.max(-3.2, Math.min(1.2, att171));
          try { get.smartBump("neiSitu171"); } catch (e171b) {
          }
          return Math.round(att171 * 100) / 100;
        }
      }
      // 修130：反一清完，"排行认定的内"就是当前唯一目标，直接放开杀（−5）。
      // 原来看他有没实打实打我方，没打就给 0，于是反清完后主公顶着 5/5 满血也不收内。
      if (side === "M") {
        let fans130 = 99;
        try { fans130 = get.smartFansLeft(from); } catch (e) { fans130 = 99; }
        if (fans130 <= 0) {
          let lock130 = null;
          try { lock130 = get.smartRankNei(from); } catch (e) { lock130 = null; }
          if (lock130 === to) {
            try { get.smartBump("neiLockHit"); } catch (e) {
            }
            return -5;
          }
          // 没有明确内 / 分不明显 → 平衡策略：不打内，先把主公优势做大
          try { get.smartBump("neiBalance"); } catch (e) {
          }
          return 0;
        }
      }
      // 3.0.55：内奸值不值得打，看他有没有实打实打我们这一边，用引擎自己的证据算，
      // 不再依赖 smartHitMe（它靠"当前已认出的阵营"记账，内奸打忠常常一条都记不上）。
      let badN = 0;
      try {
        const eng = get.smartIdEngine();
        const evN = eng && eng.ev && eng.ev[get.smartIdKey(to)];
        badN = evN ? (evN.bad || 0) : 0;
      } catch (e) {
        badN = 0;
      }
      if (side === "F") return 0;
      if (badN >= 1) return -5;
      let hitMe = false;
      try {
        hitMe = !!get.smartHitMe(from, to) || !!get.smartHitMyMate(from, to);
      } catch (e) {
        hitMe = false;
      }
      return hitMe ? -5 : 0;
    }
    // 3.0.55：证据不够硬的定性不再一锚到底。单条证据（一次打主公/一次打反）只给 −4，
    // 够 2 分才拉到死敌档 −8；否则开局一轮误判就会变成全桌围杀。
    let conf = 0;
    try {
      const eng = get.smartIdEngine();
      const evC = eng && eng.ev && eng.ev[get.smartIdKey(to)];
      conf = evC ? Math.max(evC.bad || 0, evC.good || 0) : 0;
    } catch (e) {
      conf = 0;
    }
    const hard = conf >= 2;
    if (role === "fan") return side === "M" ? (hard ? -8 : -4) : (hard ? 4.5 : 2.5);
    return side === "M" ? (hard ? 4.5 : 2.5) : (hard ? -8 : -4);
  }
  smartKnowId(viewer, target) {
    if (!viewer || !target || !target.identity) return null;
    if (viewer === target) return target.identity;
    if (target.identity === "zhu") return "zhu";
    if (target.identityShown) return target.identity;
    if (typeof target.isAlive === "function" && !target.isAlive()) return target.identity;
    try {
      if (viewer.storage && viewer.storage.zhibi && viewer.storage.zhibi.indexOf(target) >= 0) return target.identity;
    } catch (e) {
    }
    // 3.0.54：公开信息推出来的身份也算「知道」，交给定性引擎统一裁决
    try {
      return get.smartIdRoleOf(target);
    } catch (e) {
      return null;
    }
  }
  /**
   * 2026-12-03：这张牌打上去是不是"完全无效"——黑杀撞仁王盾、普通杀撞藤甲、
   * 南蛮撞藤甲/祸首/巨象、黑锦囊撞帷幕。无效还硬打＝白扔一张牌，收益层直接判死。
   */
  smartImmuneCard(card, player, target) {
    if (!card || typeof card !== "object" || !target || !card.name) return false;
    const name = card.name;
    try {
      if (player && typeof player.hasSkillTag === "function") {
        if (player.hasSkillTag("unequip", false, { name, target, card })) return false;
        if (player.hasSkillTag("unequip_ai", false, { name, target, card })) return false;
      }
    } catch (e) {
    }
    const equip = (nm) => {
      try {
        return typeof target.getEquip === "function" && !!target.getEquip(nm);
      } catch (e) {
        return false;
      }
    };
    const skill = (nm) => {
      try {
        return typeof target.hasSkill === "function" && !!target.hasSkill(nm);
      } catch (e) {
        return false;
      }
    };
    if (name === "sha") {
      if (equip("renwang") && get.color(card) === "black") return true;
      if (equip("tengjia") && !card.nature) {
        // 修193c：攻击者装备/拥有朱雀羽扇时，普通杀可被转成火杀，不再判成撞藤甲完全免疫。
        let hasZhuque193 = false;
        try {
          hasZhuque193 = !!(player && ((typeof player.getEquip === "function" && player.getEquip("zhuque")) ||
            (typeof player.hasSkill === "function" && (player.hasSkill("zhuque_skill") || player.hasSkill("zhuque_skill2")))));
        } catch (e193z) {
          hasZhuque193 = false;
        }
        if (!hasZhuque193) return true;
      }
      return false;
    }
    if (name === "nanman" || name === "wanjian") {
      if (equip("tengjia")) return true;
      if (name === "nanman" && (skill("huoshou") || skill("juxiang"))) return true;
      if (get.color(card) === "black" && skill("weimu")) return true;
    }
    return false;
  }
  /** 场上有没有"确定是敌人、手里还有牌"的顺手/过河目标；没有的话，拆身份未知的人不算错。 */
  smartFoeTakeTarget(player, cache) {
    if (!player || !game || !game.players) return false;
    const attOf = cache && cache.get && typeof cache.get.attitude === "function" ? cache.get.attitude.bind(cache.get) : (a, b) => get.attitude(a, b);
    for (const p of game.players) {
      if (!p || p === player) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      let att = 0;
      try {
        att = attOf(player, p);
      } catch (e) {
        att = 0;
      }
      if (att > -1) continue;
      if (typeof p.countCards === "function" && p.countCards("he") <= 0) continue;
      return true;
    }
    return false;
  }
  /**
   * 记录"看得见的表忠/反水"（弃掉能打主公的牌、对主公以外的目标用伤害技能）。
   * 这类动作全场都看得见，写进证据表，所有人的态度一起修正。
   */
  smartRecordLoyalMark(player, kind, name, weight) {
    if (lib.smartAI === false || !player || !game) return;
    const round = game.roundNumber || 0;
    const pk = player.playerid || player.name || "?";
    const sig = pk + "|" + round + "|" + kind + "|" + name;
    if (!game._smartMarkKeys) game._smartMarkKeys = {};
    if (game._smartMarkKeys[sig]) return;
    game._smartMarkKeys[sig] = 1;
    if (!game._smartMarks) game._smartMarks = [];
    if (game._smartMarks.length > 400) game._smartMarks.splice(0, game._smartMarks.length - 400);
    game._smartMarks.push({ key: pk, kind, name, w: weight || 0.6, round });
    game._smartMarkRev = (game._smartMarkRev || 0) + 1;
    // 修217阶段4：表忠/反水标记同步入账（kind 是 "pro"/"anti"，记在 snap.rk，别和账本 kind 混淆）。
    try {
      get.smartLedgerEntry({
        round: round || 0,
        actor: get.smartIdKey(player),
        kind: "mark",
        skill: name || "",
        w: weight || 0.6,
        snap: { rk: String(kind || "") },
      });
    } catch (x217m5) { }
  }
  /**
   * 行为立场缓存：一局只扫一遍全局历史，算出每个人的"像忠臣/像反贼"证据，
   * 以及"谁打过谁"的当事人名单。按历史长度做版本号，换一局自动重建。
   * 只统计全场都看得见的举动：
   *   打主公/伤主公＝不像忠臣（负）；救主公、打已经亮明的反贼＝像忠臣（正）。
   */
  smartHistoryCache() {
    if (lib.smartAI === false || typeof _status === "undefined" || !game) return null;
    const gh = _status.globalHistory || [];
    let useCount = 0, dmgCount = 0, moveCount = 0;
    for (const r of gh) {
      if (!r) continue;
      if (r.useCard) useCount += r.useCard.length;
      if (r.damage) dmgCount += r.damage.length;
      if (r.cardMove) moveCount += r.cardMove.length;
    }
    // 修217阶段6.1：重放读的“公开流水”换成账本按轮视图——useCard 与 cardMove 都由账本条目还原
    // （逐轮逐对象引用级校验通过才用，不通过整体回退 globalHistory）。版本号仍按引擎记录统计。
    let rounds = gh;
    try { const v217h = get.smartLedgerRounds217 ? get.smartLedgerRounds217() : null; if (v217h) rounds = v217h; } catch (x217hr) { }
    try { game._smartLedgerHist217On = rounds === gh ? 0 : 1; } catch (x217ho) { }
    // 4.0.9：旁路日志（节命/溃诛/主公技配合/伤害日志）长度与修订号也纳入历史缓存版本，
    // 否则新摸牌/新配合发生后会命中旧 _smartHist，S217 的游标与 extra 永远不追加。
    const version = gh.length + "|" + useCount + "|" + dmgCount + "|" + moveCount + "|" + (game && game._smartMarkRev || 0) + "|" + (game && game._smartSkillHitRev || 0) + "|TL" + ((game && game._smartTheftLog216) ? game._smartTheftLog216.length : 0) +
      "|ZH" + ((game && game._smartZhuHelpRev) || 0) + "|JM" + (((game && game._smartJiemingHelp193) || []).length) + "|DMG" + (((game && game._smartDmgLog194) || []).length) + "|KZ" + (((game && game._smartKuizhuHelp409) || []).length);
    if (game._smartHist && game._smartHist.version === version) return game._smartHist;
    // 修215：_smartTheftDir 是本次流水重放的派生结果，重建前先清空，
    // 避免跨多次重放把同一批夺牌条目反复 push 累积（acts151 的 _td211 引用去重挡不住不同对象）。
    try { if (game) game._smartTheftDir = []; } catch (x215c) { }
    // 修217阶段6.2：全量重放 → 折叠器（reducer）。
    // 旧做法每次版本号变化都把 0..N 轮全部重算一遍（O(局总行为)），行为越多越慢；
    // 现在把累加器与折叠函数封成一个闭包存在 game._smartHist217Fold 上：
    //   · 已收官的轮（下标 < rounds.length-1）只折一次，结果常驻（增量）；
    //   · 当前最后一轮还在长，每次调用用 snapshot/restore 在草稿上折，折完还原；
    //   · 输出对象是快照拷贝，不会再被后续折叠改动。
    const buildFolder217 = () => {
    const ATK = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "jiedao", "qizha", "jinglei", "tiaoxin", "luanwu"];
    const anti = {}, pro = {}, hit = {}, first = {}, soft = {}, combo = {}, sell = {}, chain = {};
    // 修64：拆/顺/乐/兵这类定向控制牌不进 ATK，但它糊在谁身上，挨的人一定知道是敌意。
    // 祝融顺手牵羊魏延，魏延却把她当 0 分路人，手里两张杀直接弃了（r20261211-080837）。
    const CTRL = ["shunshou", "guohe", "lebu", "bingliang", "shishou"];
    // 修68：giftDir 记"挨的人是受益型主公、这一下等于送技能"的友好定向牌，
    // 和 dirMain（真反水）分开记，避免"账本记成敌人、态度却按配合算"的双标。
    const dir = {}, dirMain = {}, giftDir = {};
    // 修97b：主动把牌送进主忠手里（仁德/好施/遗计/节命）＝全桌看得见的"帮主"。
    // 只认"偷"不认"送"，装忠的内可以把牌一路喂给主公、还能在反贼眼里保持 0.00。
    const helpM = {};
    // 4.0.0：主动把牌送给已定反贼/帮反换牌（好施等送牌技能、缔盟净得牌方为已定反）＝帮反证据。
    const helpF = {};
    // 4.0.0：可选技能“能帮却选择不发动”的反向证据：拒不帮主忠→refuseM（进引擎 bad）；
    // 拒不帮反→refuseF（进引擎 good）。同时分别 bump anti / pro 供 stance 和 AI 态度使用。
    const refuseM = {}, refuseF = {};
    // 修66-direct：direct 记录“本轮谁直接对谁出过定向牌”，伤害必须能对上这张牌才算“他打我”。
    const direct = {}, trans = {}, loyalFight = {};
    // 修65：巧变/突袭/反馈这类"技能夺牌"压根不出牌，useCard 里一条记录都没有，
    // 被夺的人（张角被张郃巧变拿走一张）却一定清楚这是敌意，结果他把两张杀全弃了、一下不还手
    // （r20261211-103612）。只认真正的"夺取"技能，送牌类（仁德/好施/节命/遗计/缔盟）不算。
    const THEFT = ["qiaobian", "tuxi", "fankui", "jieying", "jixi"];
    // 修97b：主动送牌的技能（牌是自己决定给谁的）。缔盟是交换、不算送。
    // 仁德不在这里——它有专门的收口 smartNoteRende，避免同一次送牌记两遍。
    // 修191c：技能 id 有 olhaoshi / olhaoshi_give / reyiji 等变体，按包含匹配，不能只认裸 id。
    const GIVE = ["haoshi", "yiji", "jieming"];
    const isGiveSkill191 = (sk) => !!sk && GIVE.some((g) => sk.indexOf(g) >= 0);
    const moveSkill = (ev) => {
      try {
        let cur = ev, guard = 0;
        while (cur && guard++ < 14) {
          const nm = cur.name;
          if (nm && nm !== "lose" && nm !== "loseAsync" && nm !== "gain" && nm !== "gainMultiple" && lib.skill && lib.skill[nm]) return nm;
          cur = typeof cur.getParent === "function" ? cur.getParent() : null;
        }
      } catch (e) {
      }
      return "";
    };
    // 4.0.0：判断 lose/gain 是否来自 moveCard（巧变等「移动场上的牌」）。
    // 这类动牌已由 smartRecordMoveCard400 按真正决策者 A 落账（A 对 C 友好/伤害），旧 lose→gain 配对不再把 C 当夺牌者重复记。
    const moveCardActor400 = (ev) => {
      try {
        let cur = ev, guard = 0;
        while (cur && guard++ < 18) {
          if (cur._smartMoveCard400) return String((cur._smartMoveCard400 && cur._smartMoveCard400.actorKey) || "__");
          if (cur.name === "moveCard") return "__";
          cur = typeof cur.getParent === "function" ? cur.getParent() : null;
        }
      } catch (e400g) {
      }
      return null;
    };
    // 修36：主忠互殴的“配合识别”只在双方都确实是主忠时启用，反贼/内奸打主忠照旧记账。
    const mainId = (x) => x === "zhu" || x === "zhong" || x === "mingzhong";
    // 修168：只认公开主忠（主公本人 / 已亮明或阵亡翻牌的忠臣），绝不读未知目标的真实 identity。
    const pubMain = (p) => {
      if (!p) return false;
      if (p === game.zhu) return true;
      let shown = false;
      try { shown = !!(p.identityShown || (typeof p.isAlive === "function" && !p.isAlive())); } catch (e) { shown = false; }
      return shown && (p.identity === "zhong" || p.identity === "mingzhong");
    };
    const sameMain = (a, b) => !!(pubMain(a) && pubMain(b));
    // 4.0.4（用户口径）：张角不管是什么身份，别人用“杀”打他都不记录行为（既不记打主/反，也不记配合/帮主）。
    const isZjFolder404 = (p) => {
      try {
        if (!p) return false;
        const nmz = String(p.name || "").toLowerCase();
        const trz = String(get.translation(p) || "");
        return nmz.indexOf("zhangjiao") >= 0 || trz.indexOf("张角") >= 0;
      } catch (eZj404) { return false; }
    };
    const isSha404 = (nm) => nm === "sha" || nm === "huosha" || nm === "leisha" || nm === "bingsha";
    // 4.0.6：烈弓等让杀不可闪（directHit 命中）时，对张角的杀按敌对行为正常入账。
    const directHitObj404 = (evt, t) => {
      try {
        if (!evt || !t || !evt.directHit) return false;
        const dh = evt.directHit;
        for (let i = 0; i < dh.length; i++) if (dh[i] === t) return true;
      } catch (eDHo404) { }
      return false;
    };
    const noShanObj404 = (evt, t) => {
      try {
        if (!evt || !t || !evt._smartNoShan404) return false;
        return evt._smartNoShan404.indexOf(t) >= 0;
      } catch (eNS404o) { }
      return false;
    };
    // 卖血/受击触发类技能：被人砍一下反而是收益（奸雄、反馈、刚烈、遗计、放逐、节命、悲歌、英魂、悲歌…）
    // 修41：张角【雷击】是“出闪即反击”，砍他一下等于送一张闪给他打敌人，同属这一类。
    // 修68：3.0 里同一个技能常有 xin/old/re/sp 前缀版本，白名单只写裸 id 会整体失效
    // （张角若拿到 xinleiji，hasCounter 一律 false，"送闪配合"永远判不出来，反手雷击队友）。
    const SELL = ["jianxiong", "fankui", "ganglie", "yiji", "fangzhu", "jieming", "beige", "yinghun", "chengxiang", "enyuan", "buqu", "tianxiang", "xinsheng", "leiji",
      "xinleiji", "xinguidao", "guidao", "releiji", "refankui", "reganglie", "xinjianxiong", "xinfankui", "xinganglie"];
    const hasCounter = (p) => {
      if (!p || typeof p.hasSkill !== "function") return false;
      try {
        for (const s of SELL) if (p.hasSkill(s)) return true;
      } catch (e) {
        return false;
      }
      return false;
    };
    const key = (p) => p && (p.playerid || p.name) || "?";
    const bump = (obj, k, v) => {
      obj[k] = (obj[k] || 0) + v;
    };
    let ri = -1;
    const hitOnce = (victim, attacker) => {
      const hk = key(victim) + ">" + key(attacker);
      bump(hit, hk, 1);
      if (first[hk] === void 0) first[hk] = ri;
    };
    // 修64：定向牌（杀/决斗/火攻/顺/拆/乐/兵…）记到"挨的人"名下；同时单独记一份"谁打过主公"。
    // 修129：w 是证据权重。AOE 扫到主公、技能夺牌从别人手里拿一张，都只是「试探/波及」，
    // 一律记 0.5——要出现两次才凑够 1 分，单次不许把一个人判成敌人（用户口径：
    // 「试探出手的、AOE 波及的仇恨值要减低一半，至少出现两次才算敌人」）。
    const dirOnce = (victim, attacker, gift, w) => {
      const ww = typeof w === "number" ? w : 1;
      if (gift) {
        bump(giftDir, key(victim) + ">" + key(attacker), ww);
        return;
      }
      if (ww < 1) {
        try { get.smartBump("halfEvi"); } catch (e) { }
      }
      bump(dir, key(victim) + ">" + key(attacker), ww);
      if (victim === game.zhu) bump(dirMain, key(attacker), ww);
    };
    const revealed = (p) => !!(p && p.identity === "fan" && (p.identityShown || typeof p.isAlive === "function" && !p.isAlive()));
    const foldRound = (round, riIn, ledgerRec) => {
      if (!round) return;
      ri = riIn;
      // 修35：离间/驱虎这类"被别人技能逼着出的牌"是虚拟牌（没有实体牌），
      // 不能当成出牌者本人的敌意证据，否则主公会把被离间决斗过的忠臣当成反贼打。
      const forcedHere = [];
      // 修36：本轮“真的掉了血”的攻击对，以及“谁对别人造成了伤害”。
      // 只有真掉血才算“伤过我”；朝我扔了张杀、被我闪掉的，只算提防。
      const dmgPair = {}, dmgOut = {};
      for (const evt of round.damage || []) {
        const s0 = evt && evt.source, t0 = evt && evt.player;
        if (!s0 || !t0 || s0 === t0) continue;
        const n0 = evt.num || 1;
        const p0 = key(s0) + ">" + key(t0);
        dmgPair[p0] = (dmgPair[p0] || 0) + n0;
        dmgOut[key(s0)] = (dmgOut[key(s0)] || 0) + n0;
      }
      // 修41：这个人在本轮有没有对“除某人以外”的第三方打出过伤害（张角雷击要打第三方才算送闪）。
      const hitOtherThan = (who, except) => {
        const pre = key(who) + ">";
        for (const kk in dmgPair) {
          if (kk.indexOf(pre) !== 0) continue;
          const other = kk.slice(pre.length);
          if (other && other !== except) return true;
        }
        return false;
      };
      // 修68：判定"打的是受益型主公、这一下是送技能"。
      // 原来 dirOnce 无条件把"打主公"记进 dirMain，而下面 200 行又把它判成 combo 配合——
      // 于是"送闪帮主公雷击"的人账本上永远是反水，修67 的队友兜底被 dirMain 一票否决，
      // 主公反手就用【雷击】把他打死（r20261211-153327：甄宓杀张角触发雷击打伊籍，张角转头雷击甄宓）。
      const giftStrike = (victim, attacker) => {
        try {
          if (!victim || victim === attacker) return false;
          // 打主公：允许身份未知的人（内奸装忠、忠臣送闪都算）；
          // 打忠臣：只允许明确的同阵营（反贼砍有雷击的忠臣，不能靠这一条洗白）。
          if (victim.identity !== "zhu" && !sameMain(attacker, victim)) return false;
          if (!hasCounter(victim)) return false;
          if ((anti[key(attacker)] || 0) > 1.5) return false; // 有前科的不洗白
          return hitOtherThan(victim, key(attacker));
        } catch (e) {
          return false;
        }
      };
      for (const evt of round.useCard || []) {
        const src = evt && evt.player;
        if (!src) continue;
        const name = evt.card && evt.card.name;
        if (!name) continue;
        let virtualCard = false;
        try {
          const cs = evt.card && evt.card.cards;
          virtualCard = !cs || !cs.length;
        } catch (e) {
          virtualCard = false;
        }
        if (virtualCard) {
          for (const t of evt.targets || []) {
            if (t && t !== src) forcedHere.push(key(src) + ">" + key(t));
          }
          continue;
        }
        const sk = key(src);
        const atk = ATK.indexOf(name) >= 0;
        const ctl = CTRL.indexOf(name) >= 0;
        // 修129：luanwu/luanji 也是扫全场的群体牌，和南蛮/万箭同权（试探/波及 0.5）。
        const isGroup = name === "nanman" || name === "wanjian" || name === "luanwu" || name === "luanji";
        // 修148（用户口径④）：AOE 一律不算判断依据（连半权也不记）：南蛮/万箭/乱武/乱击整条跳过。
        if (isGroup) {
          try { get.smartBump("aoeNoEvi148"); } catch (e148a) {
          }
          continue;
        }
        for (const t of evt.targets || []) {
          if (!t || t === src) continue;
          // 4.0.4：张角（无论身份）被“杀/火杀/雷杀/兵杀”命中时，出杀者这条行为整条不记（不含配合、表忠、反水）。
          // 4.0.6/4.0.7：但烈弓等 directHit 不可闪、或公开信息明知张角当前没闪时，这刀是敌对行为，照常记录。
          if (isZjFolder404(t) && isSha404(name) && !directHitObj404(evt, t) && !noShanObj404(evt, t)) {
            try { get.smartBump("shaZhangjiaoSkip404"); } catch (e404a) { }
            continue;
          }
          // 修66-direct：同一轮内“谁直接对谁出了什么牌”，damage 归因要用
          if (atk && !(isGroup && sameMain(src, t))) direct[sk + ">" + key(t)] = name;
          // 修66-ally：同阵营把乐/兵贴到自己人身上，是 AI 自己的失误，不是“他在进攻我”
          if (ctl && sameMain(src, t) && (name === "lebu" || name === "bingliang")) {
            bump(soft, key(t) + ">" + sk, 1);
            try { get.smartBump("allyDelay"); } catch (e) { }
            continue;
          }
          // 修66-ally：同阵营 AOE 波及（主忠放南蛮扫到自己人）不算反水
          if (isGroup && sameMain(src, t)) continue;
          if (atk || ctl) {
            // 修181：顺/拆只认结算结果——判定区乐/兵(含国色)、闪电、孙尚香装备、无结果都跳过；
          // 只有掉了手牌/装备才按敌意进账本。
          if (ctl && (name === "guohe" || name === "shunshou")) {
            let gr181 = "harm";
            try { gr181 = get.smartGuoheShunResult181(evt, src, t, round._ctxMove ? { cardMove: round._ctxMove.slice() } : round); } catch (e181d) { gr181 = "harm"; }
            if (gr181 !== "harm") continue;
          }
            // 修129（口径修正）：只有"对身份不明的人试探"才减半。身份明确（主公／已亮明／已阵亡公开）
            // 的顺拆照旧整条算；群体牌扫到的仍是波及，一律半条。
            let idKnown129 = false;
            try {
              idKnown129 = t === game.zhu || !!t.identityShown ||
                (typeof t.isAlive === "function" && !t.isAlive());
            } catch (e) {
              idKnown129 = true;
            }
            const w129a = isGroup ? 0.5 : (ctl && !idKnown129 ? 0.5 : 1);
            dirOnce(t, src, !!(atk && giftStrike(t, src)), w129a);
          }
          if (t.identity === "zhu") {
            if (atk) {
              // 修41：打有“被闪/受伤即反击”技能的主公（张角【雷击】要的就是这一下闪），
              // 只要他反手对第三方打出了伤害，这一下就是送闪配合，不是反水。
              // 修68：和 dirOnce 共用同一判定，账本与态度不再各说各话。
              let counterZhu = false;
              try {
                counterZhu = giftStrike(t, src);
              } catch (e) {
                counterZhu = false;
              }
              try {
                if (t === game.zhu && atk) {
                  const gd = game._smartGiftDiag || (game._smartGiftDiag = {});
                  gd[key(src)] = { has: hasCounter(t) ? 1 : 0, anti: anti[sk] || 0, other: hitOtherThan(t, sk) ? 1 : 0, gift: counterZhu ? 1 : 0 };
                }
              } catch (e) {
              }
              if (counterZhu) {
                get.smartBump("giftStrike");
                const ck = key(t) + ">" + sk;
                if (!combo[ck]) {
                  combo[ck] = 1;
                  bump(pro, sk, 0.6);
                  try {
                    if (get.smartLogEvent) {
                      game._smartComboLog = game._smartComboLog || {};
                      if (!game._smartComboLog[ck]) {
                        game._smartComboLog[ck] = 1;
                        get.smartLogEvent("配合", src, "对 " + (get.translation(t) || t.name) + " 使用" +
                          (get.translation(name) || name) + "，触发其反击技能打第三方 → 判为送闪配合，不计反水");
                      }
                    }
                  } catch (e) {
                  }
                }
              } else {
                bump(anti, sk, 1);
              }
            } else if (name === "tao") bump(pro, sk, 2.0);
          }
          if (atk) {
            // 修68：打"信念已经认定是反贼、但还没亮明"的人，同样是表忠。
            // 原来只认 revealed（已亮/已死），真忠臣开局打了暗反一分不得，内奸打主公却稳稳扣分，天平单向倾斜。
            // 4.0.1（定格不回溯）：首次折叠时把「打的目标当时是否已亮明/引擎已定反」算好写进账目快照，
            // 以后缓存重置重放只读快照，不会按目标后来才定成反而回头补记表忠。
            let fanPro68 = 0;
            const fk68 = key(t);
            let fFrozen68 = null;
            try {
              if (ledgerRec && ledgerRec.snap && ledgerRec.snap.fanPro &&
                Object.prototype.hasOwnProperty.call(ledgerRec.snap.fanPro, fk68)) {
                fFrozen68 = ledgerRec.snap.fanPro[fk68];
              }
            } catch (xF68) { fFrozen68 = null; }
            if (fFrozen68 === 0 || fFrozen68 === 1) {
              fanPro68 = fFrozen68;
            } else {
              if (revealed(t)) fanPro68 = 1;
              else {
                try {
                  if (get.smartIdRoleOf && get.smartIdRoleOf(t) === "fan") fanPro68 = 1;
                } catch (e195f) {
                  fanPro68 = 0;
                }
              }
              try {
                if (ledgerRec) {
                  if (!ledgerRec.snap) ledgerRec.snap = {};
                  if (!ledgerRec.snap.fanPro) ledgerRec.snap.fanPro = {};
                  ledgerRec.snap.fanPro[fk68] = fanPro68 ? 1 : 0;
                }
              } catch (xF68w) { }
            }
            if (fanPro68 > 0) bump(pro, sk, 1.5 * fanPro68);
            const dk = sk + ">" + key(t);
            const pk = key(t) + ">" + sk;
            if (dmgPair[dk]) {
              // 修36：铁索配合（主忠用属性牌打连环中的队友）由伤害循环单独判，
              // 这里不再记成“他伤过我”，否则白名单只砍一半。
              const elemCard = /^(huosha|leisha|bingsha|huogong)$/.test(name);
              let chainCard = false;
              try {
                chainCard = !!(elemCard && sameMain(src, t) && (anti[sk] || 0) <= 1.5 &&
                  typeof t.isLinked === "function" && t.isLinked() &&
                  typeof t.hp === "number" && t.hp - (dmgPair[dk] || 1) > 0);
              } catch (e) {
                chainCard = false;
              }
              if (!chainCard) hitOnce(t, src);
            } else {
              // 修36：打了我但没打中（我闪了/八卦/免伤）。这不足以认定“伤过我”。
              // 修41：已经判成“送闪配合”的（combo 已置 1）不再记提防。
              if (!combo[pk]) bump(soft, pk, 1);
              // 如果他打完这一下之后，我反而对别人造成了伤害 —— 说明这是“先挨一下才能发动”的配合
              // （张角雷击要闪、夏侯惇刚烈/郭嘉遗计/曹操奸雄要挨伤），判为配合，不记仇。
              if ((sameMain(src, t) || hasCounter(t)) && (dmgOut[key(t)] || 0) > 0 && hitOtherThan(t, sk) && (anti[sk] || 0) <= 1.5 && !combo[pk]) {
                combo[pk] = 1;
                bump(pro, sk, 1.2);
                try {
                  if (get.smartLogEvent) {
                    game._smartComboLog = game._smartComboLog || {};
                    if (!game._smartComboLog[pk]) {
                      game._smartComboLog[pk] = 1;
                      get.smartLogEvent("配合", src, "对 " + (get.translation(t) || t.name) + " 使用" +
                        (get.translation(name) || name) + "未造成伤害，对方随即对敌出手 → 判为技能配合，不计敌意");
                    }
                  }
                } catch (e) {
                }
              }
            }
          }
        }
      }
      for (const evt of round.damage || []) {
        const src = evt && evt.source;
        const t = evt && evt.player;
        if (!src || !t || src === t) continue;
        // 4.0.6：张角（无论身份）被普通“杀”造成的伤害不记行为；但烈弓等 directHit 不可闪的杀照常记。
        if (isZjFolder404(t)) {
          let dnm404 = "";
          let pu404 = null;
          try {
            dnm404 = (evt.card && evt.card.name) || "";
            if (typeof evt.getParent === "function") pu404 = evt.getParent("useCard");
            if (!dnm404 && pu404 && pu404.card) dnm404 = pu404.card.name || "";
          } catch (e404d) { dnm404 = ""; }
          if (isSha404(dnm404) && !(pu404 && (directHitObj404(pu404, t) || noShanObj404(pu404, t)))) {
            try { get.smartBump("shaZhangjiaoSkip404"); } catch (e404d2) { }
            continue;
          }
        }
        if (forcedHere.indexOf(key(src) + ">" + key(t)) >= 0) continue;
        const num = evt.num || 1;
        const sk = key(src);
        // 修66-direct：没有直接对这个受害者出过牌 —— 流离/借刀/离间/刚烈/雷击/铁索传导，不计敌意
        if (!direct[sk + ">" + key(t)]) {
          bump(trans, sk + ">" + key(t), num);
          try { get.smartBump("transIgnore"); } catch (e) { }
          continue;
        }
        // 修36：铁索传导——主忠用属性杀打自家连环人，伤害顺着连环导给敌方，这是配合，不是内耗。
        let chainHit = false;
        try {
          const nat = evt.nature;
          if (sameMain(src, t) && (nat === "fire" || nat === "thunder") && (anti[sk] || 0) <= 1.5 &&
            typeof t.isLinked === "function" && t.isLinked() &&
            typeof t.hp === "number" && t.hp - num > 0) {
            chainHit = true;
            const pk3 = key(t) + ">" + sk;
            if (!chain[pk3]) {
              chain[pk3] = 1;
              bump(pro, sk, 0.8);
              try {
                if (get.smartLogEvent) {
                  get.smartLogEvent("配合", src, "对连环中的 " + (get.translation(t) || t.name) + " 造成属性伤害 → 判为铁索传导配合，不计敌意");
                }
              } catch (e) {
              }
            }
          }
        } catch (e) {
          chainHit = false;
        }
        if (!chainHit) {
          // 修129：群体牌（南蛮/万箭/乱武/乱击）扫出来的伤害只算半条证据——被扫到是"波及"，
          // 不是"专门打你"。AOE 扫主公同理：半条，两次才够 1 分（修128 之后这里只剩真伤害）。
          const dn129 = direct[sk + ">" + key(t)] || "";
          const aoe129 = dn129 === "nanman" || dn129 === "wanjian" || dn129 === "luanwu" || dn129 === "luanji";
          // 修148：AOE 扫出来的伤害不算任何一方的证据（原来算半条）。
          if (aoe129) {
            try { get.smartBump("aoeNoEvi148"); } catch (e148b) { }
            continue;
          }
          const w129 = 1;
          if (t.identity === "zhu") bump(anti, sk, 1.2 * num * w129);
          else if (revealed(t)) {
            // 修66：打已亮明反贼是硬表忠，权重给足
            bump(pro, sk, 2.0 * num * w129);
            bump(loyalFight, sk, num * w129);
          }
          hitOnce(t, src);
        }
        // 修36：主忠互砍但砍的是卖血将、这一下又砍不死 —— 这是“换技能”，不是结仇。
        try {
          if (sameMain(src, t) && num <= 1 && typeof t.hp === "number" && t.hp - num > 0 && typeof t.hasSkill === "function") {
            for (const s2 of SELL) {
              if (t.hasSkill(s2)) {
                const pk2 = key(t) + ">" + sk;
                if (!sell[pk2]) {
                  sell[pk2] = 1;
                  try {
                    if (get.smartLogEvent) {
                      get.smartLogEvent("配合", src, "对 " + (get.translation(t) || t.name) + " 造成 1 点伤害（" +
                        (get.translation(s2) || s2) + "） → 判为卖血配合，只降罚");
                    }
                  } catch (e) {
                  }
                }
                break;
              }
            }
          }
        } catch (e) {
        }
      }
      // 修65：cardMove 里配一次 lose/gain，拿到"谁从谁手上拿走什么"。
      // 修211：globalHistory 的 cardMove 只收 lose（gain 事件只写进 player.getHistory("gain")），
      // 原来在 cardMove 里找 name==="gain" 永远配不到（「技能夺牌记敌」恒为 0）；
      // 现改为顺着 lose 的父事件链找 gain/gainMultiple/gainAsync 的获得者，cardMove 里的 gain 保留做兜底。
      if (round.cardMove && round.cardMove.length) {
        const loseEv = new Map(), gainBy = new Map();
        for (const mv of round.cardMove) {
          if (!mv || !mv.cards || !mv.player) continue;
          if (mv.name === "lose") {
            for (const c2 of mv.cards) if (c2 && !loseEv.has(c2)) loseEv.set(c2, mv);
          } else if (mv.name === "gain") {
            for (const c2 of mv.cards) if (c2 && !gainBy.has(c2)) gainBy.set(c2, mv.player);
          }
        }
        loseEv.forEach((lev, c2) => {
          if (gainBy.has(c2)) return;
          try {
            let ev = lev;
            for (let up = 0; up < 12 && ev; up++) {
              ev = typeof ev.getParent === "function" ? ev.getParent() : null;
              if (!ev) break;
              const en = String(ev.name || "");
              if ((en === "gain" || en === "gainMultiple" || en === "gainAsync") && ev.player && ev.player !== lev.player) {
                gainBy.set(c2, ev.player);
                break;
              }
            }
          } catch (e211g) {
          }
        });
        gainBy.forEach((gainer, card2) => {
          const lev = loseEv.get(card2);
          if (!lev || !gainer || lev.player === gainer) return;
          const mca400 = moveCardActor400(lev);
          // 巧变等把 B 的牌移给第三方 C（C≠A）：已按 A 对 C 的友好/伤害落账，旧夺牌配对不再把 C 当夺牌者。
          // 若牌是移回 A 自己（C=A），保留旧路径按 A 夺 B 记。
          if (mca400 !== null && mca400 !== get.smartIdKey(gainer)) return;
          const sk = moveSkill(lev);
          if (String(sk).indexOf("fangzhu") >= 0 || String(sk).indexOf("放逐") >= 0) return;
          if (THEFT.indexOf(sk) < 0) return;
          // 修216：【突袭】夺牌改由出牌流水直接落账（见 smartLogFlow 的 _smartTheftLog216），
          // 这里的事件链配对路径只留给巧变/反馈/劫营/奇袭，避免同一次夺牌两边各记一条。
          if (sk === "tuxi") return;
          // 修129（口径修正）：只有"对身份不明的人试探"才减半，身份明确（主公／已亮明／已阵亡公开）
          // 的照旧整条算。12-14 那局张辽(反) 突袭同时抽了大乔(未亮明)和主公，大乔当场把他从
          // 4.75 打到 −4.00 又贴兵粮——抽未亮明的人只记半条，要两次才凑够 1 分。
          let vKnown129 = true;
          try {
            const vp0 = lev.player;
            vKnown129 = !!(vp0 === game.zhu || vp0.identity === "zhu" || vp0.identityShown ||
              (typeof vp0.isAlive === "function" && !vp0.isAlive()));
          } catch (e) {
            vKnown129 = true;
          }
          dirOnce(lev.player, gainer, false, vKnown129 ? 1 : 0.5);
          // 修98：夺牌的方向要记账。突袭/巧变/反馈/劫营/奇袭都是"从谁手里抢"，
          // 抢主忠＝朝主忠动手，抢已亮明的反贼＝帮主。
          // 12-12 那局张辽(内) 突袭主忠 15 次、账本里一条都没有，只剩下"他杀过反贼"这一条 pro，
          // 于是反贼姜维把他看成 +1.0 的主忠，整局追着他打——"偷主忠牌的人被当主忠"就是这么来的。
          let vSide98 = "?";
          try {
            const gk98 = key(gainer);
            const vp98 = lev.player;
            if (vp98 === game.zhu || vp98.identity === "zhu") vSide98 = "M";
            else if (vp98.identityShown || (typeof vp98.isAlive === "function" && !vp98.isAlive())) {
              if (vp98.identity === "zhong" || vp98.identity === "mingzhong") vSide98 = "M";
              else if (vp98.identity === "fan") vSide98 = "F";
            }
            if (vSide98 === "M") {
              bump(anti, gk98, 1.2);
              if (vp98 === game.zhu) bump(dirMain, gk98, 1);
              get.smartBump("theftDir");
            } else if (vSide98 === "F") {
              bump(pro, gk98, 1.0);
            }
          } catch (e) {
          }
          // 修212：键统一成身份状态机的 smartIdKey（"p"+playerid），原来用 playerid 原值、
          // 和 acts151/labNow 的 pN 键对不上，导致条目落不进对应角色头上（张辽突袭两条全丢）。
          let zhuSkip212 = 0;
          try {
            // 修212（用户口径）：突袭发动当时主公手里有牌（本来可以偷主）却没偷、改偷身份未定的人 → 表忠（pro）。
            if (sk === "tuxi" && vSide98 === "?") {
              const ak212 = get.smartIdKey(gainer);
              const zk212 = get.smartIdKey(game.zhu);
              // 修215：突袭快照比对轮次不再用「现在打到第几轮」（game.roundNumber），
              // 改用这批 cardMove 事件所属 history 条目上钉好的真实轮次（修199 的 _smartRoundNo），
              // 否则日志不是第 1 轮当场生成时，快照 r=1 对不上结算时的 game.roundNumber=2，越主表忠被静默跳过。
              const rn212 = (round && round._smartRoundNo != null) ? round._smartRoundNo : (game.roundNumber || 0);
              const ts212 = game._smartTuxiSnap || [];
              for (let i212 = ts212.length - 1; i212 >= 0; i212--) {
                const s212 = ts212[i212];
                if (!s212 || s212.r !== rn212 || s212.a !== ak212) continue;
                if ((s212.zc || 0) > 0 && (s212.tg || []).indexOf(zk212) < 0) zhuSkip212 = 1;
                break;
              }
            }
          } catch (x212t) { }
          const th = game._smartTheftDir || (game._smartTheftDir = []);
          if (th.length < 40) th.push({
            round: (round && round._smartRoundNo != null) ? round._smartRoundNo : (game.roundNumber || 0),
            victim: get.translation(lev.player) || lev.player.name,
            thief: get.translation(gainer) || gainer.name,
            skill: get.translation(sk) || sk,
            thiefKey: get.smartIdKey(gainer),
            victimKey: get.smartIdKey(lev.player),
            vSide: vSide98,
            zhuSkip: zhuSkip212
          });
        });
        // 修97b：仁德/好施这类"主动给牌"把牌送进主忠手里，记成帮主证据。
        // r22:38 曹丕局：刘备(内) 第1轮仁德给主公孟获、第2~4轮连给忠臣邓艾 3+1/2/2 张，
        // 反贼侧对他的态度全程 0.00（没有任何证据），曹丕手里三张杀够得到的只有他，最后全弃。
        gainBy.forEach((gainer, card2) => {
          const lev = loseEv.get(card2);
          if (!lev || !gainer || lev.player === gainer) return;
          if (moveCardActor400(lev) !== null) return;
          const sk = moveSkill(lev);
          if (String(sk).indexOf("fangzhu") >= 0 || String(sk).indexOf("放逐") >= 0) return;
          if (!isGiveSkill191(sk)) return;
          // 4.0.0/4.0.1（用户口径：收牌方判定 + 事发定格）：
          // 首次折叠时按当时公开身份/引擎推定身份算出收牌方侧别（主忠 M / 反 F / 未定或内 ""），写进这条账目的快照；
          // 以后缓存重置重放只读快照，不按收牌人后来才定的身份回头改判。
          const gk400 = get.smartIdKey(gainer);
          let giveSide400 = null;
          try {
            if (ledgerRec && ledgerRec.snap && ledgerRec.snap.giveSide &&
              Object.prototype.hasOwnProperty.call(ledgerRec.snap.giveSide, gk400)) {
              giveSide400 = ledgerRec.snap.giveSide[gk400];
            }
          } catch (x400gsr) { giveSide400 = null; }
          if (giveSide400 !== "M" && giveSide400 !== "F" && giveSide400 !== "") {
            const gs = get.smartEvidenceSide(gainer);
            let gRole400 = null;
            try { gRole400 = get.smartIdRoleOf(gainer); } catch (x400gr) { gRole400 = null; }
            if (gainer === game.zhu || gs === "M" || gRole400 === "zhong") giveSide400 = "M";
            else if (gs === "F" || gRole400 === "fan") giveSide400 = "F";
            else giveSide400 = "";
            try {
              if (ledgerRec) {
                if (!ledgerRec.snap) ledgerRec.snap = {};
                if (!ledgerRec.snap.giveSide) ledgerRec.snap.giveSide = {};
                ledgerRec.snap.giveSide[gk400] = giveSide400;
              }
            } catch (x400gsw) { }
          }
          // 注：若这里触发了重建，记完加分后必须清掉这次缓存的引擎结论，避免「未含本次加分的结论按新 ver 缓存住」。
          if (giveSide400 === "M") {
            bump(pro, key(lev.player), 2.0);
            bump(helpM, key(lev.player), 1);
            try { game._smartIdEng = null; } catch (x400ic) { }
            return;
          }
          // 4.0.0（用户口径：好施正常算，给反记 anti、给忠主记 pro）：收牌方是公开反贼或身份引擎已定反贼 →
          // 送牌者记 anti / 帮反（好施不再因强制给牌降权）。未定者仍不记，避免把给牌给路人误判成帮反。
          if (giveSide400 === "F") {
            bump(anti, key(lev.player), 2.0);
            bump(helpF, key(lev.player), 1);
            try { game._smartIdEng = null; } catch (x400ic2) { }
          }
        });
        // 4.0.2/4.0.8（用户口径）：【掣政】nzry_zhizheng 和【鞬出】jianchu 造成的目标弃牌也要进身份行为账本；
        // 只认 discardPlayerCard 父链里带 nzry_zhizheng/rechezheng/jianchu 的失去牌，
        // 【制霸】继续按 smartZhuSkillNames 的 skip 排除、重铸无目标照旧不计。
        // 落成与技能打人同形的一条 harmCtrl（_smartSkillHits），方向和 pro/anti 由 calcPlaced151 按目标当时公开/推定身份判：
        // 弃已定反的牌→pro（表忠），弃主忠的牌→anti，弃未定/内→中性；每次发动记 1 条。
        loseEv.forEach((lev, c2) => {
          if (gainBy.has(c2)) return;
          if (!lev || !lev.player) return;
          try {
            let curZZ = lev, guardZZ = 0, byZZ = null, hitZZ = "", showZZ = "";
            while (curZZ && guardZZ++ < 24) {
              let nmZZ = "";
              try { nmZZ = String(curZZ.name || ""); } catch (eZZnm) { nmZZ = ""; }
              if (nmZZ === "discardPlayerCard" && curZZ.player) byZZ = curZZ.player;
              if (nmZZ && nmZZ !== "lose" && nmZZ !== "loseAsync" && nmZZ !== "gain" && nmZZ !== "gainMultiple" && lib.skill && lib.skill[nmZZ]) {
                let trZZ = "";
                try { trZZ = String((get.translation && get.translation(nmZZ)) || ""); } catch (eZZtr) { trZZ = ""; }
                if (nmZZ === "nzry_zhizheng" || nmZZ === "rechezheng" || trZZ.indexOf("掣政") >= 0) {
                  hitZZ = nmZZ; showZZ = "掣政";
                } else if (nmZZ === "jianchu" || /jianchu/i.test(nmZZ) || trZZ.indexOf("鞬出") >= 0) {
                  hitZZ = nmZZ; showZZ = "鞬出";
                }
              }
              curZZ = typeof curZZ.getParent === "function" ? curZZ.getParent() : null;
            }
            if (!hitZZ || !byZZ || byZZ === lev.player) return;
            const zzs = String(byZZ.playerid || byZZ.name || "");
            const zzt = String(lev.player.playerid || lev.player.name || "");
            if (!zzs || !zzt || zzs === zzt) return;
            let zzRound = 0;
            if (ledgerRec && ledgerRec.round) zzRound = ledgerRec.round;
            else if (round && round._smartRoundNo != null) zzRound = round._smartRoundNo;
            else zzRound = game.roundNumber || 0;
            let zzRi = Math.max(0, zzRound - 1);
            try { if (ledgerRec && typeof ledgerRec.ri === "number") zzRi = Math.max(0, ledgerRec.ri); } catch (eZZri) { }
            let zzUc = 0, zzH = zzRi + 1;
            try {
              const ghZZ = _status.globalHistory || [];
              zzH = ghZZ.length || zzH;
              const hrZZ = ghZZ[zzRi];
              zzUc = hrZZ && hrZZ.useCard ? hrZZ.useCard.length : 0;
            } catch (eZZgh) { }
            let zzCardId = "";
            try {
              zzCardId = String((c2 && (c2.cardid || c2.id)) || (lev.cards && lev.cards[0] && (lev.cards[0].cardid || lev.cards[0].id)) || "");
            } catch (eZZcid) { zzCardId = ""; }
            const zzKey = "zz|" + hitZZ + "|" + zzRound + "|" + zzs + "|" + zzt + "|" + zzCardId + "|" + (lev.visible ? 1 : 0);
            game._smartSkillHitKeys = game._smartSkillHitKeys || {};
            if (game._smartSkillHitKeys[zzKey]) return;
            game._smartSkillHitKeys[zzKey] = 1;
            const arrZZ = game._smartSkillHits || (game._smartSkillHits = []);
            arrZZ.push({
              s: zzs, t: zzt, n: showZZ || "掣政", r: zzRound, w: 1.2, h: zzH, uc: zzUc,
              ord: zzRi * 1000 + Math.min(zzUc, 980) + 0.6, zz: 1,
            });
            if (arrZZ.length > 300) arrZZ.splice(0, 100);
            game._smartSkillHitRev = (game._smartSkillHitRev || 0) + 1;
            try { game._smartIdEng = null; } catch (eZZei) { }
            try { get.smartBump(showZZ === "鞬出" ? "jianchuLedger" : "zhizhengLedger"); } catch (eZZb) { }
          } catch (eZZall) { }
        });
      }
    };
    const dicts = () => ({ anti, pro, hit, first, soft, combo, sell, chain, dir, dirMain, giftDir, helpM, helpF, refuseM, refuseF, direct, trans, loyalFight });
    const snapshot = () => {
      const o = {};
      const dd = dicts();
      for (const k in dd) o[k] = Object.assign({}, dd[k]);
      return o;
    };
    const restore = (o) => {
      const dd = dicts();
      for (const k in dd) {
        const t = dd[k];
        for (const kk in t) delete t[kk];
        Object.assign(t, o[k]);
      }
    };
    // 逐条折叠：一条账目就是一次已结算的事件（useCard / lose），当场并入常驻累加器。
    // 用一个只含该事件的“伪轮”喂给同一个 foldRound，口径与整轮折叠逐字相同。
    // 顺/拆的“是否真造成损害”要等结算的 lose 落地才知道（修181），所以这两类 useCard 先挂起，
    // 等同轮 lose 到了 / 下一张牌来了 / 换轮了再折——仍是事件驱动，只是等它自己的结算结果。
    let deferred = [];
    const loseByRound = {};
    const flushDeferred = () => {
      if (!deferred.length) return;
      const list = deferred;
      deferred = [];
      for (const d of list) foldRound({ useCard: [d.evt], cardMove: [], _ctxMove: loseByRound[d.ri] || [] }, d.ri, d.rec || null);
    };
    const foldEntry = (entry) => {
      if (!entry) return;
      // 4.0.0：可选固定受益人技能“不发动”的反向证据账目（无 _ev，按事发定格的方向直接折进计数器）。
      if (entry.kind === "decline") {
        const dSide400 = entry.snap && entry.snap.side;
        const dAkey400 = entry.snap && entry.snap.akey;
        if (!dAkey400 || (dSide400 !== "M" && dSide400 !== "F")) return;
        if (dSide400 === "M") {
          bump(anti, dAkey400, 1);
          bump(refuseM, dAkey400, 1);
        } else {
          bump(pro, dAkey400, 1);
          bump(refuseF, dAkey400, 1);
        }
        return;
      }
      // 4.0.0：缔盟换牌账目（无 _ev，按结算当时定格的好坏方向直接折进证据），
      // 净得牌方为已定反/主忠：送牌者记 anti + helpF / pro + helpM（每张 2.0 / 1 点，与送牌技能同刻度）。
      if (entry.kind === "dimeng") {
        const dmSide = entry.snap && entry.snap.side;
        const dmAkey = entry.snap && entry.snap.akey;
        const dmN = Math.max(1, entry.num || (entry.snap && entry.snap.n) || 1);
        if (!dmAkey || (dmSide !== "M" && dmSide !== "F")) return;
        if (dmSide === "M") {
          bump(pro, dmAkey, 2.0 * dmN);
          bump(helpM, dmAkey, dmN);
        } else {
          bump(anti, dmAkey, 2.0 * dmN);
          bump(helpF, dmAkey, dmN);
        }
        return;
      }
      if (!entry._ev) return;
      if (entry.kind === "useCard") {
        const nmE = entry._ev && entry._ev.card && entry._ev.card.name;
        if (nmE === "guohe" || nmE === "shunshou") {
          // 换轮了先把上一轮的挂起项结掉
          if (deferred.some((d) => d.ri !== entry.ri)) flushDeferred();
          deferred.push({ evt: entry._ev, ri: entry.ri, rec: entry });
          return;
        }
        flushDeferred();
        foldRound({ useCard: [entry._ev] }, entry.ri, entry);
      } else if (entry.kind === "lose") {
        (loseByRound[entry.ri] || (loseByRound[entry.ri] = [])).push(entry._ev);
        foldRound({ cardMove: [entry._ev] }, entry.ri, entry);
        flushDeferred();
      }
    };
    return { fold: foldRound, foldEntry, flushDeferred, snapshot, restore, dicts, lastSeq: 0, ledgerRef: null };
    };
    // ——事件驱动调度：游标只向前，每条账目在写入/结算时折一次；不再按轮重放，也不再草稿折尾轮——
    try { game._smartHist217NewFolder = buildFolder217; } catch (x217nf) { }
    let F = game && game._smartHist217Fold;
    const L217 = game._smartLedger || (game._smartLedger = []);
    if (F && (F.ledgerRef !== L217 || (F.lastSeq || 0) > (game._smartLedgerSeq || 0))) F = null;
    if (!F) {
      try { game._smartHist217Fold = null; } catch (x217f0) { }
      F = buildFolder217();
      F.ledgerRef = L217;
      game._smartHist217Fold = F;
      game._smartTheftDir = [];
      try { get.smartBump("foldReset217"); } catch (x217fr) { }
    }
    for (const en217 of L217) {
      if (!en217 || typeof en217.seq !== "number" || en217.seq <= (F.lastSeq || 0)) continue;
      F.lastSeq = en217.seq;
      try { F.foldEntry(en217); } catch (x217fe) { }
    }
    const DD = F.dicts();
    const cp = (o) => Object.assign({}, o);
    const anti = cp(DD.anti), pro = cp(DD.pro), helpM = cp(DD.helpM), helpF = cp(DD.helpF), refuseM = cp(DD.refuseM), refuseF = cp(DD.refuseF);
    const hit = cp(DD.hit), first = cp(DD.first), soft = cp(DD.soft), combo = cp(DD.combo), sell = cp(DD.sell), chain = cp(DD.chain),
      dir = cp(DD.dir), dirMain = cp(DD.dirMain), giftDir = cp(DD.giftDir), trans = cp(DD.trans), loyalFight = cp(DD.loyalFight);
    // 4.0.9（用户口径）：不再把 _smartSkillHits 无条件折进旧 anti/dirMain。
    // 技能打人/弃目标牌（含掣政、鞬出、骁果等）已经统一由 acts151 的 harmCtrl 按目标公开/推定身份定方向，
    // 这里再累加一份会让打未定/已定反的中性、忠向技能也被旧账本误记成反。
    const keyO = (p) => p && (p.playerid || p.name) || "?";
    const bumpO = (obj, k, v) => { obj[k] = (obj[k] || 0) + v; };
    for (const m2 of game && game._smartMarks || []) {
      if (!m2 || !m2.key) continue;
      if (m2.kind === "anti") bumpO(anti, m2.key, m2.w || 1);
      else bumpO(pro, m2.key, m2.w || 0.6);
    }
    // 修97b：仁德送进主忠手里的张数（每张一条），反贼视角满 2 张就算主忠打手。
    for (const hm2 of game && game._smartHelpMain || []) {
      if (!hm2 || !hm2.key) continue;
      bumpO(helpM, hm2.key, hm2.n || 1);
    }
    const stance = {};
    for (const p of (game.players || []).concat(game.dead || [])) {
      if (!p) continue;
      const k = keyO(p);
      stance[k] = Math.max(-1, Math.min(1, ((pro[k] || 0) - (anti[k] || 0)) / 2));
    }
    // 修216：把出牌流水直接落账的【突袭】夺牌记录灌进 _smartTheftDir（供身份状态机 acts151 消费）。
    // 条目字段与旧配对路径完全一致：{ round, victim, thief, skill, thiefKey, victimKey, vSide, zhuSkip }。
    // 键统一用 smartIdKey（pN）；vSide / zhuSkip 都是事发当时定格的值（不回溯）。
    try {
      const tl216s = (game && game._smartTheftLog216) || [];
      if (tl216s.length) {
        const th216s = game._smartTheftDir || (game._smartTheftDir = []);
        for (const rec216 of tl216s) {
          if (!rec216 || !rec216.thiefKey || !rec216.victimKey) continue;
          if (rec216.thiefKey === rec216.victimKey) continue;
          let dup216 = false;
          for (const old216 of th216s) {
            if (!old216) continue;
            if (old216.thiefKey === rec216.thiefKey && old216.victimKey === rec216.victimKey &&
              old216.skill === "tuxi" && old216.round === (rec216.round || 1)) { dup216 = true; break; }
          }
          if (dup216) continue;
          if (th216s.length >= 40) break;
          th216s.push({
            round: rec216.round || 1,
            victim: rec216.victim || "",
            thief: rec216.thief || "",
            skill: "tuxi",
            thiefKey: rec216.thiefKey,
            victimKey: rec216.victimKey,
            vSide: rec216.vSide || "?",
            zhuSkip: rec216.zhuSkip ? 1 : 0
          });
        }
      }
    } catch (x216th) {
    }
    // （事件驱动模式无常驻草稿，累加器本身即常驻状态；输出是拷贝，不受后续折叠影响。）
    game._smartHist = { version, stance, hit, anti, pro, helpM, helpF, refuseM, refuseF, first, soft, combo, sell, chain, dir, dirMain, giftDir, trans, loyalFight };
    return game._smartHist;
  }
  // 修217阶段6.2：结算收尾钩子调用——把账本里 seq 大于游标的新账目立刻并入常驻累加器（定格在结算完成时）。
  smartHistPump217() {
    if (typeof game === "undefined" || !game) return 0;
    const L = game._smartLedger || [];
    let F = game._smartHist217Fold;
    if (!F) {
      const mk = game._smartHist217NewFolder;
      if (typeof mk !== "function") return 0;
      F = mk(); F.ledgerRef = L; game._smartHist217Fold = F; game._smartTheftDir = [];
    } else if (F.ledgerRef !== L) return 0;
    let n = 0;
    for (const en of L) {
      if (!en || typeof en.seq !== "number" || en.seq <= (F.lastSeq || 0)) continue;
      F.lastSeq = en.seq;
      try { F.foldEntry(en); } catch (x217pm) { }
      n++;
    }
    // 4.0.0：结算折叠可能改写了证据累加器（例如送牌/缔盟当场记 pro/anti/helpM/helpF），
    // 让 smartHistoryCache 下次重新拷贝输出，避免命中旧的 _smartHist 缓存。
    if (n > 0) { try { game._smartHist = null; } catch (x400hc) { } }
    return n;
  }
  // 修217阶段6.3a 对拍（只读）：身份引擎直读账本搭的轮槽 vs 账本按轮视图，逐轮逐对象引用一致才算 MATCH。
  smartLedgerAuditId217() {
    if (typeof game === "undefined" || !game) return null;
    try { get.smartIdEngine(); } catch (x217id0) { return null; }
    const on = game._smartLedgerView217On;
    const L = game._smartLedger || [];
    const arr = [];
    for (const en of L) {
      if (!en || !en._ev || typeof en.ri !== "number" || en.ri < 0) continue;
      let s = arr[en.ri];
      if (!s) s = arr[en.ri] = { useCard: [], damage: [], cardMove: [] };
      if (en.kind === "useCard") s.useCard.push(en._ev);
      else if (en.kind === "lose") s.cardMove.push(en._ev);
    }
    for (let i = 0; i < arr.length; i++) if (!arr[i]) arr[i] = { useCard: [], damage: [], cardMove: [] };
    const v = get.smartLedgerRounds217();
    let bad = [];
    let uL = 0, mL = 0, uV = 0, mV = 0;
    if (v) {
      if (v.length !== arr.length) bad.push({ len: [v.length, arr.length] });
      const n = Math.min(v.length, arr.length);
      for (let i = 0; i < n; i++) {
        const a = arr[i], b = v[i];
        uL += a.useCard.length; mL += a.cardMove.length;
        uV += (b.useCard || []).length; mV += (b.cardMove || []).length;
        let ok = a.useCard.length === (b.useCard || []).length && a.cardMove.length === (b.cardMove || []).length;
        if (ok) {
          for (let j = 0; j < a.useCard.length; j++) if (a.useCard[j] !== b.useCard[j]) { ok = false; break; }
          if (ok) for (let j = 0; j < a.cardMove.length; j++) if (a.cardMove[j] !== b.cardMove[j]) { ok = false; break; }
        }
        if (!ok) bad.push({ ri: i, u: [a.useCard.length, (b.useCard || []).length], m: [a.cardMove.length, (b.cardMove || []).length] });
      }
    }
    const eng = game._smartIdEng || {};
    const out = {
      verdict: (on === 2 && v && !bad.length) ? "MATCH" : (on === 2 && !v ? "LEDGER_ONLY" : "DIFF"),
      on: on, rounds: arr.length, useL: uL, useV: uV, loseL: mL, loseV: mV,
      bad: bad.slice(0, 10), role: Object.keys(eng.cls || eng.role || {}).length
    };
    game._smartLedgerAuditId217 = out;
    return out;
  }
  // 修217阶段6.3b-2 对拍审计（只读外部状态，尾部会重建快照）：
  // 把「常驻事实快照增量构建」的结果与「丢掉快照、从零全量扫一遍」的结果按角色表 / ev 逐键对比。
  smartLedgerAuditIdState217() {
    if (typeof game === "undefined" || !game) return null;
    const pick = (e) => {
      if (!e) return null;
      return JSON.stringify({ role: e.role || {}, ev: e.ev || {}, last: e.last151 || {}, rev: e.rev166 || {}, nei: e.nei ? get.smartIdKey(e.nei) : null });
    };
    try { get.smartIdEngine(); } catch (x217s0) { return { verdict: "ERR", msg: String(x217s0 && x217s0.message || x217s0) }; }
    const st0 = game._smartIdSnap217;
    if (!st0) return { verdict: "NOSNAP" };
    const info = {
      doneEv: st0.doneEv, doneActs: st0.doneActs, doneWux: st0.doneWux,
      acts: (st0.acts || []).length, extra: (st0.extra || []).length,
      h55: Object.keys(st0.H55 || {}).length, cur: JSON.parse(JSON.stringify(st0.cur || {})),
    };
    const rounds = (game._smartIdEng && true) ? ((_status.globalHistory || []).length) : 0;
    // 增量侧也必须强制真重建（只清引擎结果、保留快照），否则 get.smartIdEngine 可能直接命中 ver 缓存返回旧结论。
    game._smartIdEng = null;
    let mid = null;
    try { mid = get.smartIdEngineBuild(); } catch (x217s0b) { return { verdict: "ERR", state: info, msg: String(x217s0b && x217s0b.message || x217s0b) }; }
    const a = pick(mid);
    game._smartIdSnap217 = null;
    // 同时清掉引擎结果缓存，否则 smartIdEngineBuild 会在 ver 命中后直接返回旧对象，根本不是从零全量重扫。
    game._smartIdEng = null;
    let after = null;
    try { after = get.smartIdEngineBuild(); } catch (x217s1) { return { verdict: "ERR", state: info, msg: String(x217s1 && x217s1.message || x217s1) }; }
    const b = pick(after);
    let verdict = a === b ? "MATCH" : "DIFF";
    const st1 = game._smartIdSnap217 || {};
    const state2 = { doneEv: st1.doneEv, doneActs: st1.doneActs, doneWux: st1.doneWux, acts: (st1.acts || []).length, extra: (st1.extra || []).length, h55: Object.keys(st1.H55 || {}).length };
    const out = {
      verdict: verdict, rounds: rounds, inc: info, fresh: state2,
      roles: Object.keys((after && after.role) || {}).length,
      histOn: game._smartLedgerView217On, view: game._smartLedgerView217On,
    };
    if (verdict === "DIFF") {
      try {
        const A = JSON.parse(a), B = JSON.parse(b);
        const rd = [];
        for (const k in Object.assign({}, A.role, B.role)) if ((A.role[k] || "") !== (B.role[k] || "")) rd.push(k + ":" + (A.role[k] || "-") + "/" + (B.role[k] || "-"));
        const ed = [];
        for (const k in Object.assign({}, A.ev, B.ev)) if (JSON.stringify(A.ev[k] || null) !== JSON.stringify(B.ev[k] || null)) {
          ed.push(k + " " + ((A.ev[k] || {}).good) + "/" + ((A.ev[k] || {}).bad) + " vs " + ((B.ev[k] || {}).good) + "/" + ((B.ev[k] || {}).bad));
        }
        out.roleDiff = rd.slice(0, 10); out.evDiff = ed.slice(0, 10);
      } catch (x217s2) { }
    }
    game._smartLedgerAuditIdState217 = out;
    return out;
  }
  // 阶段6.2 对拍审计（只读）：增量折叠（常驻累加器 + 草稿折尾轮） vs 从零全量折叠同一批轮记录。
  // MATCH 才说明「只折新增」与「每回全重放」逐键逐值一致；DIFF 列出第一处分歧。
  smartLedgerAuditFold217() {
    if (typeof game === "undefined" || !game) return null;
    try { get.smartHistoryCache(); } catch (x217af0) { return null; }
    const cur = game._smartHist, mk = game._smartHist217NewFolder;
    if (!cur || typeof mk !== "function") return { verdict: "NODATA" };
    let rounds = null;
    try { rounds = get.smartLedgerRounds217() || null; } catch (x217af1) { rounds = null; }
    const histOn = !!rounds;
    if (!rounds) rounds = _status.globalHistory || [];
    const keepTheft = (game._smartTheftDir || []).slice();
    const keepDiag = { gift: game._smartGiftDiag, combo: game._smartComboLog };
    const F0 = mk();
    game._smartTheftDir = [];
    try { for (let i = 0; i < rounds.length; i++) F0.fold(rounds[i], i); } catch (x217af2) { }
    const keptTheft0 = (game._smartTheftDir || []).slice();
    game._smartTheftDir = keepTheft;
    const D = F0.dicts();
    const R = {};
    for (const k in D) R[k] = Object.assign({}, D[k]);
    const keyO = (p) => p && (p.playerid || p.name) || "?";
    const bumpO = (o, k, v) => { o[k] = (o[k] || 0) + v; };
    // 4.0.9：对拍同样不再把 _smartSkillHits 无条件累进 anti/dirMain（统一由 acts151 harmCtrl 定方向）。
    for (const m2 of game._smartMarks || []) {
      if (!m2 || !m2.key) continue;
      if (m2.kind === "anti") bumpO(R.anti, m2.key, m2.w || 1);
      else bumpO(R.pro, m2.key, m2.w || 0.6);
    }
    for (const hm2 of game._smartHelpMain || []) {
      if (!hm2 || !hm2.key) continue;
      bumpO(R.helpM, hm2.key, hm2.n || 1);
    }
    const FIELDS = ["anti", "pro", "hit", "first", "soft", "combo", "sell", "chain", "dir", "dirMain", "giftDir", "helpM", "helpF", "refuseM", "refuseF", "trans", "loyalFight"];
    const diffs = [];
    let keys = 0;
    for (const f of FIELDS) {
      const a = cur[f] || {}, b = R[f] || {};
      for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) {
        keys++;
        const va = a[k], vb = b[k];
        if (va !== vb) { if (diffs.length < 12) diffs.push({ f, k, inc: va, full: vb }); }
      }
    }
    const out = {
      verdict: diffs.length ? "DIFF" : "MATCH",
      histOn: histOn ? 1 : 0, rounds: rounds.length,
      done: game._smartHist217Fold ? (game._smartHist217Fold.lastSeq || 0) : -1,
      keys, diffs, theft: [(cur && game._smartTheftDir || []).length, keptTheft0.length, keepTheft.length],
      stance: Object.keys(cur.stance || {}).length
    };
    game._smartLedgerAuditFold217 = out;
    return out;
  }
  /**
   * 修36：主忠互砍卖血将（奸雄/反馈/刚烈/遗计/放逐/节命…），砍一下换技能——不按结仇算。
   */
  smartSellHit(viewer, other) {
    if (!viewer || !other) return false;
    const c = get.smartHistoryCache();
    if (!c || !c.sell) return false;
    return !!c.sell[(viewer.playerid || viewer.name) + ">" + (other.playerid || other.name)];
  }
  /**
   * 修36：他朝我扔过牌、但我没掉血（闪了/免伤）——只算提防，不算结仇。
   */
  smartSoftHit(viewer, other) {
    if (!viewer || !other) return false;
    const c = get.smartHistoryCache();
    if (!c || !c.soft) return false;
    return !!c.soft[(viewer.playerid || viewer.name) + ">" + (other.playerid || other.name)];
  }
  /**
   * 修36：这一下是配合（我闪了之后立刻对敌出手），不是敌意。
   */
  smartComboHit(viewer, other) {
    if (!viewer || !other) return false;
    const c = get.smartHistoryCache();
    if (!c || !c.combo) return false;
    return !!c.combo[(viewer.playerid || viewer.name) + ">" + (other.playerid || other.name)];
  }
  // 修64：他有没有用定向牌糊过我（挨的人必知）。
  // 修129：只算"整条"证据（≥1）。AOE 波及 / 技能夺牌 只记 0.5，单次不成立，要两次。
  smartDirHit(viewer, other) {
    if (!viewer || !other) return false;
    const c = get.smartHistoryCache();
    if (!c || !c.dir) return false;
    return (c.dir[(viewer.playerid || viewer.name) + ">" + (other.playerid || other.name)] || 0) >= 1;
  }
  // 修64：他用定向牌打过主公几次（杀/决斗/顺/拆/乐/兵，AOE 不算）。
  smartDirMain(p) {
    if (!p) return 0;
    const c = get.smartHistoryCache();
    if (!c || !c.dirMain) return 0;
    return c.dirMain[p.playerid || p.name] || 0;
  }
  // 修66：对已亮明反贼造成过的实际伤害次数——表忠硬证据
  smartLoyalFight(p) {
    if (!p) return 0;
    const c = get.smartHistoryCache();
    if (!c || !c.loyalFight) return 0;
    return c.loyalFight[p.playerid || p.name] || 0;
  }
  // 修68：这个人被"viewer 的信念"认定为反贼的概率（0~1）。用来给"打了暗反"记表忠分。
  smartBeliefFan(p, viewer) {
    if (!p) return 0;
    try {
      const bb = get.smartBelief(viewer || game.zhu);
      const pr = bb && bb.roles && bb.roles[p.playerid || p.name];
      if (!pr) return 0;
      const f = typeof pr.fan === "number" ? pr.fan : 0;
      return f > 0 && f < 1 ? f : f >= 1 ? 1 : 0;
    } catch (e) {
      return 0;
    }
  }
  smartStance(target) {
    if (!target) return 0;
    const c = get.smartHistoryCache();
    if (!c) return 0;
    return c.stance[target.playerid || target.name] || 0;
  }
  /**
   * 修97b：他主动往主忠手里送过几张牌（仁德/好施/遗计/节命）。
   * 这是全场都看得见的"帮主"行为，和底牌无关：装忠的内把牌喂给主公，一样会被这条抓到。
   */
  smartHelpMain(p) {
    if (!p) return 0;
    const c = get.smartHistoryCache();
    if (!c || !c.helpM) return 0;
    return c.helpM[p.playerid || p.name] || 0;
  }
  /** 4.0.0：他帮反（送牌给已定反贼 / 缔盟让已定反贼净得牌）的条数——身份引擎 base 的 bad 证据。 */
  smartHelpFan(p) {
    if (!p) return 0;
    const c = get.smartHistoryCache();
    if (!c || !c.helpF) return 0;
    return c.helpF[p.playerid || p.name] || 0;
  }
  /** 4.0.0：拒不帮主忠（可选固定受益技能能帮主忠却选择不发动）的条数——引擎 base 的 bad 证据。 */
  smartRefuseM(p) {
    if (!p) return 0;
    const c = get.smartHistoryCache();
    if (!c || !c.refuseM) return 0;
    return c.refuseM[p.playerid || p.name] || 0;
  }
  /** 4.0.0：拒不帮反（可选固定受益技能能帮反贼却选择不发动）的条数——引擎 base 的 good 证据。 */
  smartRefuseF(p) {
    if (!p) return 0;
    const c = get.smartHistoryCache();
    if (!c || !c.refuseF) return 0;
    return c.refuseF[p.playerid || p.name] || 0;
  }
  /**
   * 谁打过我：被谁用杀/决斗这类定向牌打过、被谁造成过伤害——这是当事人一定知道的信息。
   */
  smartHitMe(viewer, other) {
    if (!viewer || !other) return false;
    const c = get.smartHistoryCache();
    if (!c) return false;
    return !!c.hit[(viewer.playerid || viewer.name) + ">" + (other.playerid || other.name)];
  }
  /**
   * 修92：他打过"我这边的人"吗。观众看不到底牌，但看得到谁打了谁：
   * 反贼互相还不认识时，张三砍了李四（李四已经公开跳过反），张三对反贼就是敌人。
   * 蔡琰局的诸葛亮、曹丕局的关羽张飞都是这一类——原来一条证据都记不上，态度恒 0.00。
   */
  smartHitMyMate(viewer, other) {
    if (!viewer || !other || viewer === other) return false;
    const c = get.smartHistoryCache();
    if (!c || !c.hit) return false;
    const k = other.playerid || other.name;
    const all = (game && game.players || []).concat((game && game.dead) || []);
    for (const key in c.hit) {
      if (!c.hit[key]) continue;
      const i = key.indexOf(">");
      if (i < 0 || key.slice(0, i) !== k) continue;
      const qk = key.slice(i + 1);
      const q = all.find((x) => x && (x.playerid || x.name) === qk);
      if (!q || q === viewer) continue;
      try {
        if (get.smartIsMate(viewer, q, true)) return true;
      } catch (e) {
      }
    }
    return false;
  }
  /**
   * 修97d：他"正在打我们这边"吗——反没清完、内奸还没被点名时也要能还手。
   * 只看真掉血的记录（c.hit 只记伤害，顺/拆这种一次性摩擦不在里面），
   * 并且要求"打我方的伤害明显多于打对面的伤害"，避免两个同伙对喷一下就互判死敌。
   * 我方/对方都按可视行为算：
   *   主忠视角——主公、已确认同伙、帮主打反的人算我方；打主/打忠的人算对方；
   *   反贼视角——已确认同伙、打过主忠的人算我方；帮主/送牌给主的人算对方。
   */
  /**
   * 修98：内奸能不能拿火攻点主忠一下。
   * 用户口径：「内没有固定队友，按局势选择适当站边或保存实力」。
   * 火攻不是补刀（目标 ≥2 血就打不死），但它真能消耗主忠的手牌、也能削血，
   * 是内奸最合适的"小打"手段。原来态度一为正就把火攻硬禁掉（估值 −100 + filterTarget 封死），
   * 于是 12-12 那局张辽(内) 手里捏着【火攻】整局一张没出——对主公 +4.00、对忠臣 +2.00，全被闸死。
   */
  smartNeiPokeFire(nei, target) {
    try {
      if (!nei || !target || nei === target) return false;
      if (get.smartSideOf(nei) !== "N") return false;
      // 修168：目标只能按公开/已推断身份判断，不能直读 target.identity。
      let tid = null;
      try { tid = get.smartKnowId(nei, target); } catch (e) { tid = null; }
      if (!(tid === "zhu" || tid === "zhong" || tid === "mingzhong")) return false;
      // 不补最后一刀：目标只剩 1 血时不拿火攻收人（那是明牌跳反，内奸不干）
      if (typeof target.hp !== "number" || target.hp <= 1) return false;
      // 修99：火攻也得先"他自己判断该压这一边"。态度为正（要护着当盾牌）时不打。
      let att99 = 0;
      try {
        att99 = get.attitude(nei, target);
      } catch (e) {
        att99 = 0;
      }
      if (att99 > 0.8) return false;
      return true;
    } catch (e) {
      return false;
    }
  }
  smartHitOurSide(viewer, other) {
    if (!viewer || !other || viewer === other) return false;
    const sv = get.smartSideOf(viewer);
    if (sv !== "M" && sv !== "F") return false;
    // 主公的 AOE/群体牌不算"打我方"，否则主公一张南蛮，全场忠臣都要还手
    if (other === game.zhu) return false;
    const c = get.smartHistoryCache();
    if (!c || !c.hit) return false;
    const ok = other.playerid || other.name;
    const all = (game && game.players || []).concat((game && game.dead) || []);
    // 注意：被打的主公、以及 viewer 自己都不在这里算"我方"——那两种各有 `hit`/`hardMain95` 管，
    // 放进来会把"主公 AOE 溅到忠臣、忠臣记恨主公"这种误判带回来。
    const isOur = (q) => {
      if (!q || q === viewer || q === game.zhu) return false;
      try {
        if (get.smartIsMate(viewer, q, true)) return true;
      } catch (e) {
      }
      if (sv === "M") {
        try {
          if ((get.smartRankScore(viewer, q) || 0) > 0) return true;
        } catch (e) {
        }
        return false;
      }
      try {
        const h = get.smartHurtMain(q) || {};
        if ((h.dmg || 0) >= 1) return true;
        if ((get.smartAtkMain(q) || 0) >= 1) return true;
      } catch (e) {
      }
      return false;
    };
    const isFoe = (q) => {
      if (!q || q === viewer) return false;
      if (sv === "M") {
        try {
          const h = get.smartHurtMain(q) || {};
          if ((h.dmg || 0) >= 1) return true;
          if ((h.ctrl || 0) >= 1) return true;
          if ((get.smartAtkMain(q) || 0) >= 1) return true;
          if (get.smartSkillHitMain(q)) return true;
        } catch (e) {
        }
        return false;
      }
      try {
        if ((get.smartLoyalFight(q) || 0) > 0) return true;
        if ((get.smartHelpMain(q) || 0) >= 2) return true;
        if ((get.smartStance(q) || 0) >= 0.15) return true;
      } catch (e) {
      }
      return false;
    };
    let our = 0, foe = 0;
    for (const key in c.hit) {
      if (!c.hit[key]) continue;
      const i = key.indexOf(">");
      if (i < 0 || key.slice(0, i) !== ok) continue;
      const qk = key.slice(i + 1);
      const q = all.find((x) => x && (x.playerid || x.name) === qk);
      if (!q) continue;
      if (isOur(q)) our++;
      else if (isFoe(q)) foe++;
    }
    if (our <= 0) return false;
    return our * 2 > foe;
  }
  /**
   * 修97d：本视角排行里，这个人"帮我们打对面"的行为分（0 表示一点没帮）。
   */
  smartRankScore(viewer, target) {
    if (!viewer || !target) return 0;
    const side = get.smartSideOf(viewer);
    if (side !== "F" && side !== "M") return 0;
    const r = get.smartRank96(side);
    if (!r || !r.scores) return 0;
    return r.scores[target.playerid || target.name] || 0;
  }
  /**
   * 修73：出牌层的"不许打友军"硬闸门，`effect` 出口统一调用。
   * 返回 null 表示放行；返回数值表示直接采用该估值（强负值，传导加成翻不回来）。
   *
   * 语义：只要 AI 对目标有正向好感（态度 > 0.15）就算友军；主忠视角下
   * 已经认定是同阵营（亮明/死亡公开/知彼）的目标更是绝对不许动手。
   * 主公再额外加重——主公杀忠臣要弃光全部手牌，是必输交换。
   */
  smartAllyFireGate(viewer, target, final) {
    if (!viewer || !target || viewer === target) return null;
    if (lib.smartAI === false) return null;
    let att = 0;
    try {
      // 修96：统一读 smart 调整后的态度（底牌不进态度），不读 cache 原始值
      att = get.attitude(viewer, target);
    } catch (e) {
      att = 0;
    }
    let loyal = false;
    try {
      const idB = get.smartKnowId(viewer, target);
      const mainA = viewer.identity === "zhu" || viewer.identity === "zhong" || viewer.identity === "mingzhong";
      loyal = mainA && (idB === "zhu" || idB === "zhong" || idB === "mingzhong");
    } catch (e) {
      loyal = false;
    }
    const hardBase = typeof final === "number" && !isNaN(final) ? Math.min(final, 0) : 0;
    const pen = viewer.identity === "zhu" ? -40 : -20;
    if (att > 0.15 || loyal) return hardBase + pen;
    // 修74：主忠之间的"弱敌意"（−2.0 < 态度 ≤ 0.15）几乎都是兜底夹钳 foeFloor 的产物
    // Math.min(att + add, -1.6)，不是真敌意；实测 r2160 第3轮 玄司马昭(zhu) 对张怀(zhong)
    // 态度 −1.60（嫌疑只有 0.9、dir 0、没有任何挨打记录）照样连出雷杀+杀把人打死。
    // 所以：主忠视角下，只要没有"他真打过我/真打过主公"的硬证据，弱敌意一律按友军处理。
    // 真反贼是 −3.8~−9.5 这个量级，不受影响；内奸锁定是 −2.5，也在门槛外。
    const mainA74 = viewer.identity === "zhu" || viewer.identity === "zhong" || viewer.identity === "mingzhong";
    if (mainA74 && att > -2.0) {
      let hard74 = false;
      try {
        hard74 =
          (typeof get.smartDirMain === "function" && get.smartDirMain(target) >= 1) ||
          (typeof get.smartHitMe === "function" && get.smartHitMe(viewer, target)) ||
          (typeof get.smartSkillHitMain === "function" && get.smartSkillHitMain(target));
      } catch (e) {
        hard74 = false;
      }
      if (!hard74) return hardBase + pen;
    }
    return null;
  }
  /* ================= 修82/83/84：阵营纪律（阵营 > 私仇） ================= */
  // 自己的阵营：F=反贼 M=主忠 N=内奸；国战/势力局返回 null（不启用）
  smartSideOf(p) {
    if (!p) return null;
    const id = p.identity;
    if (id === "fan") return "F";
    if (id === "zhu" || id === "zhong" || id === "mingzhong") return "M";
    if (id === "nei") return "N";
    return null;
  }
  /**
   * 修96：按"针对对面阵营的行为排行"认队友与内奸，全程只用牌局可视信息
   * （谁打了谁、打了几次，全场都看得见；不读真身份、不读手牌）。
   *  反贼视角：除自己外，针对主忠（M）最强的前 N-1 人是队友（N=存活反贼配额，
   * 死一个反就少一个队友）；队友全部确认后，剩下还在打主忠的那个就是内（第 N+1 个攻击者）。
   *  主忠视角对称：按针对反贼（F）的排行认队友，其后的攻击者为内。
   * 内奸不调用本函数——内没有固定队友，按局势站边。
   */
  smartRank96(side) {
    if (lib.smartAI === false || !game || !game.players || !game.zhu) return null;
    if (side !== "F" && side !== "M") return null;
    try { get.smartBump("smartRank96"); } catch (x152) {
    }
    const all = (game.players || []).concat(game.dead || []);
    let ver = "";
    try {
      const bits = [];
      for (const p of all) {
        if (!p) continue;
        const pp = get.smartTraitorParts(p);
        bits.push((p.playerid || p.name) + ":" + (pp && pp.version || "") + ":r" + get.smartAttRev166(p));
      }
      ver = side + "|" + (_status.globalHistory || []).length + "|" + bits.join("~");
    } catch (e) {
      ver = "";
    }
    if (game._smartRank96 && game._smartRank96[side] && game._smartRank96[side].ver === ver)
      return game._smartRank96[side];
    const keyOf = (p) => p && (p.playerid || p.name) || "?";
    const enemySide = side === "F" ? "M" : "F";
    // 对指定阵营的攻击分：伤害 2 分、控制 1 分。直接读 parts 账本，只含可视行为。
    const aggAgainst = (p, sd) => {
      let d = 0, c = 0, a = 0;
      try {
        const pp = get.smartTraitorParts(p);
        const v = (pp && pp.v) || {};
        for (const k in v) {
          const e = v[k];
          if (!e) continue;
          if (e.side === sd) {
            d += e.dmg || 0; c += e.ctrl || 0;
            if (e.atk) a += e.atk.length;
          }
          const snap = e.bySide && e.bySide[sd];
          if (snap) {
            d += snap.dmg || 0; c += snap.ctrl || 0;
            if (snap.atk) a += snap.atk.length;
          }
        }
      } catch (e) {
      }
      // 修97：对主忠出过攻击牌（哪怕被闪掉）也算针对主忠的行为，权重 0.6
      return d * 2 + c + a * 0.6;
    };
    // 修97：主忠侧不能直接读 side==='F' 的账——反贼身份没亮之前账本里一条 side='F' 都没有，
    // 全表恒 0 分，于是"排名前几名"变成按 playerid 排的陌生人（软队友夹到 0），其余人吃
    // 0.8/1.6 的路人弱档，主公和忠臣整局一张杀都不出（r22:26「忠主都不会打人了」、
    // r22:21「公孙瓒为什么弃置了杀」两局都是这个形态）。
    // 改成两步，全部用可视信息：
    //   ① 反嫌疑人 = 对主忠出过攻击牌 / 造成过伤害 / 贴过兵乐的人（全场都看得见）；
    //   ② 对这些反嫌疑人动过手的人，才是"帮主打反"的忠臣候选。
    const fanSuspect = {};
    if (side === "M") {
      for (const q of all) {
        if (!q || q === game.zhu) continue;
        let qs = 0;
        try {
          const h = get.smartHurtMain(q) || {};
          qs = (h.dmg || 0) * 2 + (h.ctrl || 0) +
            (typeof get.smartAtkMain === "function" ? get.smartAtkMain(q) : 0);
        } catch (e) {
          qs = 0;
        }
        if (qs > 0) fanSuspect[keyOf(q)] = 1;
      }
    }
    const scoreOf = (p) => {
      if (side === "F") return aggAgainst(p, "M");
      let s = 0;
      try {
        const pp = get.smartTraitorParts(p);
        const v = (pp && pp.v) || {};
        const selfKey = keyOf(p);
        for (const k in v) {
          if (!fanSuspect[k] || k === selfKey) continue;
          const e = v[k];
          if (!e) continue;
          s += (e.dmg || 0) * 2 + (e.ctrl || 0) + (e.atk ? e.atk.length * 0.6 : 0);
        }
      } catch (e) {
        s = 0;
      }
      return s;
    };
    // 存活配额：模板配额减去已阵亡且身份公开的同阵营人数
    const tpl = get.smartRoleTemplate(all.length);
    let quota = side === "F" ? (tpl.fan || 0) : 1 + (tpl.zhong || 0);
    let deadSide = 0;
    for (const p of all) {
      if (!p || typeof p.isAlive !== "function" || p.isAlive()) continue;
      const id = get.smartKnowId(game.zhu, p);
      if (side === "F") {
        if (id === "fan") deadSide++;
      } else if (id === "zhu" || id === "zhong" || id === "mingzhong") deadSide++;
    }
    quota = Math.max(1, quota - deadSide);
    // 候选：存活、非主公、已知身份不是对面阵营的人
    const cands = [];
    for (const p of game.players) {
      if (!p || p === game.zhu) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      const kid = get.smartKnowId(game.zhu, p);
      if (side === "F" && (kid === "zhong" || kid === "mingzhong")) continue;
      if (side === "M" && kid === "fan") continue;
      cands.push({ p, s: scoreOf(p) });
    }
    // 攻击分降序，playerid 升序做固定裁决，保证同阵营所有 AI 拿到同一份排序
    cands.sort((a, b) => b.s !== a.s ? b.s - a.s : (a.p.playerid || 0) - (b.p.playerid || 0));
    const need = Math.max(0, quota - 1); // 除自己外的队友数
    const scores = {};
    for (const r of cands) scores[keyOf(r.p)] = r.s;
    // 共享的只是排序结果；每个 viewer 知道自己的身份，视角名单必须排除自己
    const out = { ver, quota, need, ranked: cands, scores };
    if (!game._smartRank96) game._smartRank96 = {};
    game._smartRank96[side] = out;
    return out;
  }
  // 修96：viewer 视角的排行名单——排除自己后，前 need 名是队友，其后第一个攻击分>0 的是内
  smartRankView96(viewer) {
    const side = get.smartSideOf(viewer);
    if (side !== "F" && side !== "M") return null;
    const r = get.smartRank96(side);
    if (!r) return null;
    const rest = r.ranked.filter((x) => x.p !== viewer);
    // 修148（用户口径⑥）：排除法要把自己的身份算进去。反贼配额的 smartFanUnseen 本来就含自己；
    // 主忠侧 quota=主+忠总数，忠臣视角下主公和自己各占一位，剩下给别人的忠位只有 quota-2。
    // 原来一律用 quota-1，忠臣视角永远多留一个"忠位"，多出来的那个内被当忠、排除法永远点不到。
    let needV = r.need;
    if (side === "M" && viewer !== game.zhu) needV = Math.max(0, r.need - 1);
    // 修140：内奸倾向高的人不许占忠位。曹操局里他全程不打人（s=0），因为同分按 playerid 排
    // 被塞进了忠位，rankSoftMate96 的 Math.max(att + add, 0) 再把"救反"的负证据抹成 0.00，
    // 点名就算点出来也抬不动态度。主忠侧先按倾向分把这种人挤出忠位、顺延给下一位。
    let mateRows = rest.slice(0, needV);
    if (side === "M") {
      try {
        const keep140 = [], susp140 = [];
        for (const x of rest) {
          let ln2 = 0;
          try {
            ln2 = get.smartNeiLean(x.p, viewer);
          } catch (e) {
            ln2 = 0;
          }
          // 修195：原边界 s<2 漏掉 s=2 却内奸度已很高的（貂蝉 5.25 仍被当硬队友）；
          // 现在 s<=2 且内奸倾向>2 的先挤出忠位候选。
          if (ln2 > 2 && (x.s || 0) <= 2) susp140.push(x);
          else keep140.push(x);
        }
        if (susp140.length) {
          mateRows = keep140.concat(susp140).slice(0, needV);
          get.smartBump("mateLean140");
        }
      } catch (e) {
      }
    }
    const mates = mateRows.map((x) => x.p);
    const mateConfirmed = mateRows.map((x) => x.s > 0);
    const allConfirmed = needV > 0 && mateRows.length >= needV && mateConfirmed.every(Boolean);
    let nei = null;
    // 修201（用户口径）：取消内奸候选排行榜、倾向提前点名和名额补位；内奸只认身份引擎维护的唯一当前内奸。
    let fanAlive97 = 1;
    try {
      fanAlive97 = Math.max(0, (get.smartFanQuota() || 0) - (get.smartFanDeadTally(viewer) || 0));
    } catch (e97) {
      fanAlive97 = 1;
    }
    if (side === "M") {
      try {
        const eng201r = get.smartIdEngine();
        if (eng201r && eng201r.nei && eng201r.nei !== viewer) nei = eng201r.nei;
      } catch (e201r) {
        nei = null;
      }
    }
    const neiClear130 = false;
    const neiEarly138 = false;
    return { quota: r.quota, need: needV, mates, mateConfirmed, allConfirmed, nei, neiClear: neiClear130, neiEarly: neiEarly138, fanAlive: fanAlive97 };
  }
  // 修96：target 是不是 viewer 的排行队友。hardOnly 时只认"已确认"（攻击分>0）的队友。
  smartIsRankMate(viewer, target, hardOnly) {
    const v = get.smartRankView96(viewer);
    if (!v) return false;
    const idx = v.mates.indexOf(target);
    if (idx < 0) return false;
    if (hardOnly) {
      // 修195（用户口径）：硬队友 +4.00 保底必须与身份引擎统一口径。
      // 旧排行 mateConfirmed（s>0）只是攻击分，不是身份结论；身份引擎没定死时不能直接给硬队友。
      let rt195 = "";
      try { rt195 = get.smartIdRoleOf(target) || ""; } catch (e195rm) { rt195 = ""; }
      const sv195 = get.smartSideOf(viewer);
      if (sv195 === "M") return rt195 === "zhu" || rt195 === "zhong" || rt195 === "mingzhong";
      if (sv195 === "F") return rt195 === "fan";
      return false;
    }
    return true;
  }
  /**
   * 修142：反清完后点名用的「对主忠侧敌意」——扫全局流水，数他对主公/已确认忠臣出过的攻击牌与控制牌。
   * 为什么不用 smartTraitorParts：它只看最近几轮，颜良文丑(内) 第 9 轮打过忠臣袁术，到第 11 轮已经
   * 掉出窗口，于是他和真忠在嫌疑分上并列 0，排除法只能按打反分选，正好把真忠点成内。
   */
  smartHitMainSide142(p, viewer) {
    if (!p || !viewer) return 0;
    let n = 0;
    const mine142 = {};
    for (const q of game.players || []) {
      if (!q || q === p) continue;
      if (q === game.zhu) {
        mine142[keyOf(q)] = 1;
        continue;
      }
      try {
        const kid142 = get.smartKnowId(viewer, q);
        if (kid142 === "zhong" || kid142 === "mingzhong") mine142[keyOf(q)] = 1;
      } catch (e142) {
      }
    }
    const atk142 = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "jiedao", "qizha",
      "jinglei", "tiaoxin", "guohe", "shunshou", "lebu", "bingliang"];
    try {
      for (const r of _status.globalHistory || []) {
        for (const e of (r && r.useCard) || []) {
          if (!e || e.player !== p || !e.card) continue;
          if (atk142.indexOf(e.card.name) < 0) continue;
          for (const tt142 of e.targets || []) {
            if (!tt142 || tt142 === p) continue;
            if (mine142[keyOf(tt142)]) {
              n++;
              break;
            }
          }
        }
      }
    } catch (e) {
    }
    return n;
  }
  /**
   * 修140（用户口径）：内奸倾向分。修130/138 原来拿"打反攻击分 s"点名，可 s 衡量的是
   * 「替主忠打了多少反」，而内奸的典型行为恰恰是「不打人、弃攻击牌、救反」——越像内，s 越低，
   * 点名就越轮不到他（曹操局整局 s=0、态度 0.00、打内奸守卫 42 次空转）。
   * 这里换成和"内"正相关的三项：内奸嫌疑分（打主忠/弃攻击牌/闪电，已含弃牌 pts）
   * ＋ 主动资敌 giftF（送牌给反、桃救反）；再用"实打反"的 s 作反向扣减，打反越凶越不像内。
   */
  /** 修151d：内奸已经公开阵亡（翻出 nei）＝内奸位已定死，不再算任何人的内奸嫌疑分。
   * 修204：只认“已阵亡”的内奸。存活且 identityShown 的内奸是主内单挑等场景下的公开身份，
   * 不是内奸位定死；旧实现把 identityShown 一并当成已死，清空 engine.nei，导致主公→内奸态度归 0、
   * 【杀】排序被 −6 压负后整手弃掉，AOE/兵粮也把唯一对手当无敌意目标。 */
  smartNeiDeadPublic151() {
    if (!game) return false;
    const lists151 = (game.players || []).concat(game.dead || []);
    for (const p151 of lists151) {
      if (!p151 || p151.identity !== "nei") continue;
      let alive151 = false;
      try {
        alive151 = typeof p151.isAlive === "function" ? !!p151.isAlive() : (game.players || []).indexOf(p151) >= 0;
      } catch (e151) {
        alive151 = false;
      }
      if (!alive151) return true;
    }
    return false;
  }
  smartNeiLean(p, viewer) {
    if (!p) return 0;
    try { if (get.smartNeiDeadPublic151()) return 0; } catch (e151) {
    }
    let susp = 0, gift = 0, s = 0;
    try {
      susp = get.smartTraitorScoreExcluding(p, viewer) || 0;
    } catch (e) {
      susp = 0;
    }
    try {
      gift = (get.smartTraitorParts(p) || {}).giftF || 0;
    } catch (e) {
      gift = 0;
    }
    try {
      const side = get.smartSideOf(viewer);
      const r = side ? get.smartRank96(side) : null;
      if (r && r.scores) s = r.scores[p.playerid || p.name] || 0;
    } catch (e) {
      s = 0;
    }
    // 修142：打反的抵扣不能把「打主忠」的嫌疑一起抹掉。
    // 原来 s=5.6 一刀扣 2.8，把有打我方证据的人压回 0，排除法只能按 s 顺序选人，正好选错。
    // 现在抵扣先被嫌疑分抵消：susp 越高，抵扣越少，打主忠的证据不会被"打了很多反"洗掉。
    let rev166 = 0;
    try { rev166 = get.smartAttRev166(p) || 0; } catch (e166) { rev166 = 0; }
    const sCut = Math.min(3, Math.max(0, (s || 0) * 0.5 - Math.max(0, susp + rev166) * 0.8));
    const v = Math.min(6, susp) + Math.min(3, gift * 1.5) - sCut + rev166;
    return Math.round(Math.max(0, v) * 100) / 100;
  }
  // 修96：本视角排行认定的明确内奸（没有明确目标时返回 null）
  smartRankNei(viewer) {
    const v = get.smartRankView96(viewer);
    return v && v.nei || null;
  }
  // 修96：反贼清空、无明确内时，主公要平衡局势——打当前最强（血+装备综合），不补最后一刀
  smartStrongest96(viewer) {
    let best = null, bestScore = -Infinity;
    for (const p of game.players) {
      if (!p || p === game.zhu) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      let s = 0;
      try { s += p.hp || 0; } catch (e) {
      }
      try { s += get.smartEquipValue(p); } catch (e) {
      }
      if (s > bestScore) { bestScore = s; best = p; }
    }
    return best;
  }
  /**
   * 修84：这人是不是"自己人"。只看当事人合法知道的公开信息，绝不看态度分
   * （态度分本身会被互殴、私仇污染，用态度判敌我就是 r 那两局的病根）。
   * 修96：队友与内奸的认定改为"针对对面阵营的行为排行"（smartRank96）。
   */
  smartIsMate(viewer, target, hardOnly) {
    const sv = get.smartSideOf(viewer);
    if (!sv || sv === "N" || !target || viewer === target) return false;
    let kid = null;
    try {
      kid = get.smartKnowId(viewer, target);
    } catch (e) {
      kid = null;
    }
    // 修96：本视角排行已认定的内奸不是队友
    if (get.smartRankNei(viewer) === target) return false;
    if (sv === "F") {
      // 主公身份全场公开，结构上不可能是反贼同伙
      if (target === game.zhu) return false;
      if (kid === "fan") return true;
      if (kid === "zhong" || kid === "mingzhong" || kid === "nei") return false;
      // 修96：行为排行认队友（hardOnly 时只认已确认的）
      if (get.smartIsRankMate(viewer, target, hardOnly)) return true;
      // 硬证据兜底：真打疼主公（伤害/技能）本身就是"已确认的反"
      try {
        if (get.smartSkillHitMain(target)) return true;
      } catch (e) {
      }
      try {
        const h = get.smartHurtMain(target) || { dmg: 0, ctrl: 0 };
        if ((h.dmg || 0) >= 1) return true;
      } catch (e) {
      }
      // 3.0.57：抢过主公牌（巧变/突袭/反馈/劫营/奇袭）也是公开跳反——这类技能不出牌、不带伤害，
      // hurtMain 与 skillHitMain 里永远是 0，只记在 dirMain。张郃 就是这么被当成路人的。
      try {
        if ((get.smartDirMain(target) || 0) >= 1) return true;
      } catch (e) {
      }
      return false;
    }
    if (kid === "zhu" || kid === "zhong" || kid === "mingzhong") return true;
    // 修195：身份引擎已定性为反/内的人绝不能再当队友。
    if (kid === "fan" || kid === "nei") return false;
    // 修122：配合过主公技（护驾出闪、激将出杀、颂威点头、暴虐陪判定、制霸主动拼点）＝表忠动作
    try {
      if ((get.smartZhuSkillHelpOf(target) || 0) > 0) return true;
    } catch (e) { }
    if (target.identityShown && (target.identity === "zhong" || target.identity === "mingzhong")) return true;
    // 修96：行为排行认队友
    if (get.smartIsRankMate(viewer, target, hardOnly)) return true;
    try {
      if ((get.smartLoyalFight(target) || 0) > 0) return true;
    } catch (e) {
    }
    return false;
  }
  /**
   * 修86：内奸站位。内奸不是"天然帮主忠"，要按局势平衡（用户口径：
   * 「两反两忠还在时，内应该站反那边」）：
   *   反贼清空 / 反比主忠少 → 压主忠（帮反）；
   *   反比主忠多 → 压反（帮主忠）；
   *   人数持平且还剩 2~3 人 → 主公有体力优势，照样压主忠；
   *   开局 4v4 均势 → 返回 null，继续装忠，两边都只小打。
   * 只数"自己合法知道"的身份（smartKnowId），不偷看底牌。
   * 返回 "M" = 该压主忠，"F" = 该压反。
   */
  /**
   * 修121：内奸站位改成纯收益判断（用户口径 2026-12-14）。
   * 旧做法是给一边贴"该压"的标签，再对该边统一 −2.5 态度，于是会出现错位：
   * 人数标签说压反，实际该收的却是主忠那边最壮的那个。
   * 现在只算一件事：打这一下，内奸自己夺冠的期望是涨还是跌。
   *   ① 两边战力（材料×血）差得越多，削强边收益越大、削弱边越是资敌；
   *   ② 把某边打空、另一边还活着 ≥2 人＝自己马上 1vN，收益大负；
   *   ③ 主公：反贼还在时主公一死＝反贼直接赢，收益极负；反清完了主公就是最后对手，收益转正。
   * 返回正数＝打他对自己有利，负数＝打他是在帮别人。
   */
  smartNeiProfit(nei, target, forceCamp) {
    if (lib.smartAI === false || !nei || !target || nei === target) return 0;
    try {
      if (get.smartSideOf(nei) !== "N") return 0;
    } catch (e) {
      return 0;
    }
    let nb = null;
    try {
      nb = get.smartNeiBalance(nei);
    } catch (e) {
      nb = null;
    }
    if (!nb) return 0;
    let kid = "";
    try {
      kid = get.smartKnowId(nei, target);
    } catch (e) {
      kid = "";
    }
    const isM = forceCamp ? forceCamp === "M" : (kid === "zhu" || kid === "zhong" || kid === "mingzhong" || target === game.zhu);
    const isF = forceCamp ? forceCamp === "F" : kid === "fan";
    if (!isM && !isF) {
      // 修195（用户口径）：身份引擎没定性的目标按中性 0 处理，不再用 smartBelief 后验概率加权收益。
      return 0;
    }
    if (!isM && !isF) return 0;
    const main = nb.main || 0, rebel = nb.rebel || 0;
    const mainAlive = nb.mainAlive || 0, rebelAlive = nb.rebelAlive || 0;
    const total = main + rebel;
    let tgtPow = 1;
    try {
      const mat = get.smartMaterial(target, null) || 0.6;
      tgtPow = Math.max(0.6, mat * Math.max(0.3, Math.min(6, target.hp == null ? 1 : target.hp)));
    } catch (e) {
      tgtPow = 1;
    }
    // 主公：反贼还在时不能一刀把他打死（打死＝冠军直接递反贼），
    // 但削弱领先方仍是正收益；反清完后先拆忠、最后主内单挑。
    if (isM && target === game.zhu) {
      if (rebelAlive >= 1) {
        if ((target.hp == null ? 1 : target.hp) <= 2) return -2.6;
      } else if (mainAlive <= 1) {
        return 2.4;
      } else {
        return -1.2;
      }
    }
    if (rebelAlive <= 0) {
      // 反贼已经清空：反贼没价值了，该拆忠臣给最后单挑铺路
      if (isF) return 0;
      return mainAlive >= 2 ? 0.8 : 0.4;
    }
    if (total <= 0) return 0;
    const m2 = isM ? Math.max(0, main - tgtPow) : main;
    const f2 = isF ? Math.max(0, rebel - tgtPow) : rebel;
    const dev0 = Math.abs(main - rebel) / total;
    const dev1 = m2 + f2 > 0 ? Math.abs(m2 - f2) / (m2 + f2) : 0;
    let profit = (dev0 - dev1) * 1.8;
    // 修171：把人数局势直接加进逐目标收益。反多于主忠(countBias<0)时打反收益提高；
    // 主忠多于反时打主忠收益提高。仍是纯收益，不做硬拦截。
    const countBias171 = typeof nb.countBias === "number" ? nb.countBias : 0;
    profit += (isM ? countBias171 : -countBias171) * 1.8;
    // 收掉某边最后一个人：另一边还活着 ≥2 人，打完就是自己 1vN
    const myAlive = isM ? mainAlive : rebelAlive;
    const otherAlive = isM ? rebelAlive : mainAlive;
    if (myAlive <= 1 && otherAlive >= 2) profit -= 1.6;
    // 修171：优势方人数占优时，打优势方至少为正收益（4反3主忠的开局，内奸先压反）。
    if (isF && rebelAlive > mainAlive) profit = Math.max(profit, 0.7);
    if (isM && mainAlive > rebelAlive) profit = Math.max(profit, 0.7);
    if (profit > 2.5) profit = 2.5;
    if (profit < -2.5) profit = -2.5;
    return profit;
  }
  smartNeiSide(viewer) {
    if (!viewer || get.smartSideOf(viewer) !== "N") return null;
    if (!game || !game.players) return null;
    // 修132（用户口径）：该压哪边按"真实还剩多少人"的局势平衡算，不再只数"已认定身份的人"。
    // 原来只数已认定的：开局内奸只认得主公，fans=0、mains=1，直接判"该压主忠"，
    // 于是 4 反 3 主忠 的开局去打主公。现在交给 smartNeiBalance 的真实人数比值。
    let nb = null;
    try {
      nb = get.smartNeiBalance(viewer);
    } catch (e) {
      nb = null;
    }
    if (!nb) return null;
    const mainAlive = nb.mainAlive || 0;
    const rebelAlive = nb.rebelAlive || 0;
    if (mainAlive <= 0 && rebelAlive <= 0) return null;
    if (rebelAlive <= 0) return "M";
    if (mainAlive <= 0) return "F";
    return (nb.bias || 0) >= 0 ? "M" : "F";
  }
  /**
   * 修106：主忠占优时，谁是内奸必须先护住的"最后一块盾牌"。
   * 病根（甘宁局 2026-12-13）：主忠还剩 3 人（刘备 5 血、袁术 3 血 9 牌、张飞 4 血），
   * 反只剩颜良文丑 1 人。内奸甘宁对反的态度被压到 −3.50，第 7 轮先【杀】收郭嘉、
   * 再用【奇袭】拆颜良文丑，自己把盾拆了——三个人头送完，场上就成 1 内打 3 主忠。
   * 内奸这时候该做的是留反、拆忠，而不是"谁血少打谁"。
   * 判定只用公开信息：存活人数（智能按已知身份数出来的）+ 目标身份认定/后验概率。
   * 反贼已清空时返回 false（进收尾逻辑）；反占优时也返回 false（那才该压反）。
   */
  smartNeiShieldFan(viewer, target) {
    if (!viewer || !target || viewer === target) return false;
    if (!game || !game.zhu || target === game.zhu) return false;
    try {
      if (get.smartSideOf(viewer) !== "N") return false;
    } catch (e) {
      return false;
    }
    let nb = null;
    try {
      nb = get.smartNeiBalance(viewer);
    } catch (e) {
      nb = null;
    }
    if (!nb) return false;
    const rebelAlive = nb.rebelAlive || 0;
    const mainAlive = nb.mainAlive || 0;
    if (rebelAlive <= 0) return false; // 反已清完，没有盾可护
    const dominant = (rebelAlive <= 1 && mainAlive >= 2) || mainAlive - rebelAlive >= 2;
    if (!dominant) return false;
    let kid = "";
    try {
      kid = get.smartKnowId(viewer, target);
    } catch (e) {
      kid = "";
    }
    if (kid === "fan") return true;
    if (kid === "zhu" || kid === "zhong" || kid === "mingzhong") return false;
    // 修195（用户口径）：身份未明的人不再按信念后验排“盾牌”；只有身份引擎已定性为 fan 的才当盾牌。
    // 未定者按中性处理，不让后验概率参与内奸的敌我判断。
    return false;
  }
  /**
   * 修85：反贼清空 + 排除法唯一 → 这人就是"明确的内奸"，可以收人。
   * 病根（曹丕局）：内奸全程装忠（曹丕→孙策 恒 +3.00、孙策→曹丕 恒 +1.6~+2.0），
   * 主忠侧既没有"态度为负"也没有"打过主"的硬证据，于是修82 的两道闸门把主公钉在原地：
   * 反贼死光、锁也锁了（第7/8轮"直接认定 曹丕"）、就是打不出最后一手。
   * 这里把"排除法"补成一种正式证据：
   *   ① 本视角反贼已清；② 全场共识锁定的内奸就是此人；
   *   ③ 其余存活、非主公、非此人、非自己者，全部能被 hard 证据判成忠（表忠/亮明忠）。
   * 三条同时成立，说明"除了他没有别人能是内"，算明确目标；缺一条不放行，
   * 避免重蹈老逻辑"把忠臣锁成内奸乱杀"的覆辙。
   */
  smartClearNeiTarget(viewer, target) {
    if (!viewer || !target || !game || !game.players) return false;
    if (get.smartSideOf(viewer) !== "M") return false;
    try {
      if ((get.smartFansLeft(viewer) || 0) > 0) return false;
    } catch (e) {
      return false;
    }
    // 修96：明确内奸＝行为排行认定的第 N+1 个攻击者（队友全部确认后才成立）
    return get.smartRankNei(viewer) === target;
  }
  /**
   * 修87：反贼视角下，"立场明显帮主"就是公开的对立证据（他救过主、给主递过牌、
   * 用无懈保过主），不是靠底牌猜出来的。用来看两件事：能不能打、要不要缓手。
   */
  smartFanSeesLoyal(target) {
    if (!target) return false;
    try {
      if ((get.smartLoyalFight(target) || 0) > 0) return true;
    } catch (e) {
    }
    // 修97b：主动往主忠手里送过 ≥2 张牌，也是公开的帮主
    try {
      if ((get.smartHelpMain(target) || 0) >= 2) return true;
    } catch (e) {
    }
    try {
      if ((get.smartStance(target) || 0) >= 0.15) return true;
    } catch (e) {
    }
    return false;
  }
  /**
   * 修96：出牌硬闸门，按"行为排行认定的阵营"拦截，不再看态度阈值。
   *  ① 排行认定的内奸＝明确目标，忠主锁定击杀（含致命一手），不再算态度；
   *  ② 同阵营（含未确认的排行队友）不许动手，没目标就弃牌；
   *  ③ 反贼只打主公/已确认忠臣/明确内；主忠在反清前只打已知反或行为上打主忠的人；
   *  ④ 反清完且无明确内：只打当前最强（血+装备），且永远不补最后一刀。
   * 内奸不设限（允许没有明确目标时小打一下）。
   * 返回 null 放行；返回数值则直接当估值（强负值，加成翻不回来）。
   */
  smartCampGate(viewer, target, card, final) {
    if (lib.smartAI === false) return null;
    if (!viewer || !target || viewer === target || !card) return null;
    const sv = get.smartSideOf(viewer);
    if (!sv) return null;
    const name = card.name;
    const off = get._smartCampOff || (get._smartCampOff = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "shunshou", "guohe", "jiedao", "lebu", "bingliang", "tiesuo"]);
    if (off.indexOf(name) < 0) return null;
    if ((name === "shunshou" || name === "guohe") && typeof target.countCards === "function" && target.countCards("j") > 0) return null;
    const hardBase = typeof final === "number" && !isNaN(final) ? Math.min(final, 0) : 0;
    const pen = sv === "M" ? -40 : -25;
    // 修104：内奸不硬锁（用户口径：判定能平衡局势就可以做任何动作），但「打主公」必须有理由：
    // 修121：内奸「打主公」不再靠"该压主忠 / 血够厚试刀"这两条理由，
    // 改成看纯收益 smartNeiProfit：反贼还在时一刀把主公打死＝冠军递反贼（负收益），
    // 削弱领先方（其实是主忠这边）才是正收益。
    // 病根（伊籍局）：4 反 3 主忠，反贼明明多一家、内奸该压反保主忠，
    // 他却第 1 轮对 3 血主公打【决斗】，主公掉到 2 血，反贼直接受益。
    if (sv === "N") {
      // 修121：内奸不再按"反还在就护主 / 人数标签"硬挡，改成看这一手的纯收益：
      // 收益跟不上（打了是帮别人夺冠）才拦，收益为正就放行让估值自己决定打不打。
      let neiPF = 0;
      try {
        neiPF = get.smartNeiProfit ? get.smartNeiProfit(viewer, target) : 0;
      } catch (e) {
        neiPF = 0;
      }
      if (neiPF <= -0.2) {
        get.smartBump(target === game.zhu ? "neiZhuHold" : "neiProfitHold");
        return hardBase - (target === game.zhu ? 12 : 15);
      }
      if (target === game.zhu) get.smartBump("neiZhu");
      return null;
    }
    // 修100：火攻是反贼/主忠的常规点伤手段，不该被阵营闸门的 −25 一刀切锁死。
    // 目标是主公、或已确认忠臣（反贼视角）时直接放行，估值层再按态度/手牌算收益。
    if (name === "huogong") {
      let hgKid100 = null;
      try {
        hgKid100 = get.smartKnowId(viewer, target);
      } catch (e) {
        hgKid100 = null;
      }
      if (target === game.zhu || hgKid100 === "zhong" || hgKid100 === "mingzhong" || (sv === "M" && hgKid100 === "fan")) {
        get.smartBump("huogongFree");
        return null;
      }
    }
    // ① 明确内奸：锁定击杀，所有闸门放行
    if (get.smartRankNei(viewer) === target) {
      get.smartBump("rankNeiKill96");
      return null;
    }
    // 修97d：反没清完、内奸还没点名时，凡"正在实打实打我们这边"的（内奸打忠臣、打反贼队友），
    // 一样可以还手。只看真掉血的记录，所以顺/拆这种一次性摩擦不会触发。
    try {
      if (get.smartHitOurSide(viewer, target)) {
        get.smartBump("hitOurSide97");
        return null;
      }
    } catch (e) {
    }
    // ② 同阵营（含未确认队友）不许动手
    if (get.smartIsMate(viewer, target)) {
      // 修105：拿队友的白银狮子给他回血，是帮忙不是内斗，放行
      if (name === "shunshou" || name === "guohe") {
        let lionG = 0;
        try {
          lionG = get.smartLionGift(viewer, target);
        } catch (e) {
          lionG = 0;
        }
        if (lionG > 0) {
          get.smartBump("lionGift");
          return null;
        }
      }
      get.smartBump("campMate");
      return hardBase + pen;
    }
    if (sv === "F") {
      // ③ 反贼可打：主公（身份公开）、已确认忠臣、行为上公开帮主/打反的人；其余路人弃牌
      if (target === game.zhu) return null;
      const kid = get.smartKnowId(viewer, target);
      if (kid === "zhong" || kid === "mingzhong") return null;
      let behLoyal96 = false;
      try {
        behLoyal96 = (get.smartLoyalFight(target) || 0) > 0 || get.smartFanSeesLoyal(target);
      } catch (e) {
        behLoyal96 = false;
      }
      if (behLoyal96) return null;
      // 修110：他真打过我、或真打过我已确认的反贼同伙——反贼必须能还手。
      // 黄月英局：孙坚(忠) 一直在砍孙尚香/黄月英，黄月英对孙坚的态度是 0.00，手里有杀全弃；
      // 陆逊局：曹操(忠) 打反贼，陆逊同样把他当路人。只看伤害账本，顺/拆这种摩擦不进这条。
      try {
        if (get.smartHitMyMate(viewer, target) || get.smartHitMe(viewer, target)) {
          get.smartBump("fanRetaliate");
          return null;
        }
      } catch (e) {
      }
      // 修104：反贼配额已满（自己 + 已露面的反 = 配比表人数），剩下未知的人不可能是反，
      // 直接按敌人处理——顺手/拆/杀都能落到他们头上，不再整回合弃牌。
      let unseen104 = 99;
      try {
        unseen104 = get.smartFanUnseen(viewer);
      } catch (e) {
        unseen104 = 99;
      }
      if (unseen104 <= 0) {
        get.smartBump("fanSweep93");
        return null;
      }
      get.smartBump("fanNoTarget");
      return hardBase + pen;
    }
    // 主忠
    let fans = 99;
    try {
      fans = get.smartFansLeft(viewer);
    } catch (e) {
      fans = 99;
    }
    if (fans > 0) {
      // ③ 反未清：可打已知反，或行为上打主忠的人（伤害/控制/技能，账本只含可视行为）
      const kid = get.smartKnowId(viewer, target);
      let beh = kid === "fan";
      if (!beh) {
        try {
          const h = get.smartHurtMain(target);
          beh = (h.dmg || 0) > 0 || (h.ctrl || 0) > 0 || get.smartSkillHitMain(target);
        } catch (e) {
          beh = false;
        }
      }
      if (!beh) {
        // 修102：反还没清完，但这个人在主动资敌（仁德/好施/遗计/节命把牌塞给反，
        // 或者拿桃/急救把反贼从濒死拉回来）——这就是公开表了内，主忠可以打他。
        let gf102 = 0;
        try {
          gf102 = (get.smartTraitorParts(target) || {}).giftF || 0;
        } catch (e) {
          gf102 = 0;
        }
        if (gf102 >= 1) {
          get.smartBump("gateGiftF");
          return null;
        }
        get.smartBump("noClearFoe");
        return hardBase + pen;
      }
      return null;
    }
    // ④ 反已清、无明确内：只打当前最强，且不补最后一刀
    const strong = get.smartStrongest96(viewer);
    if (strong !== target) {
      get.smartBump("notStrongest96");
      return hardBase + pen;
    }
    let dmg = 0;
    try {
      dmg = get.tag(card, "damage") ? 1 : 0;
    } catch (e) {
      dmg = 0;
    }
    if (name === "juedou" || name === "huogong" || name === "huosha" || name === "leisha") dmg = Math.max(dmg, 1);
    const lethal = dmg >= 1 && typeof target.hp === "number" && target.hp <= dmg;
    if (lethal) {
      get.smartBump("noLastBlow");
      return hardBase + pen;
    }
    return null;
  }
  /**
   * 身份盲模式（方案1.5）：把"原版真身份 × 暴露度"这一基底丢掉，只保留真人本来就知道的两件事
   * （主公身份全场公开、自己的身份自己知道），其余敌我全靠公开行为证据推断。
   * 开关来源（优先级从高到低）：localStorage.noname_smart_blind = "1"/"0" → lib.config.smartIdentityBlind。
   */
  smartBlind() {
    const g = typeof game !== "undefined" ? game : null;
    if (get._smartBlindGame !== g) {
      get._smartBlindGame = g;
      delete get._smartBlindCache;
    }
    if (get._smartBlindCache !== void 0) return get._smartBlindCache;
    // 作用域：只有标准身份局才有"真身份基底"可丢。国战/势力局（identity 是 shu/wu/qun/ye…）
    // 和没有主公的局一律不启用，否则基底被清零后全场互相 0、谁也不动手，直接僵死。
    let stdIdentity = false;
    try {
      const z = g && g.zhu;
      const okId = (id) => id === "zhu" || id === "zhong" || id === "mingzhong" || id === "fan" || id === "nei";
      if (z && okId(z.identity)) {
        stdIdentity = true;
        for (const p of g.players || []) {
          if (p && p.identity !== void 0 && !okId(p.identity)) {
            stdIdentity = false;
            break;
          }
        }
      }
    } catch (e) {
      stdIdentity = false;
    }
    if (!stdIdentity) {
      get._smartBlindCache = false;
      return false;
    }
    let v = false;
    try {
      if (typeof localStorage !== "undefined") {
        const s = localStorage.getItem("noname_smart_blind");
        if (s === "1") v = true;
        else if (s === "0") v = false;
      }
    } catch (e) {
    }
    if (!v) {
      try {
        if (lib.config && lib.config.smartIdentityBlind === true) v = true;
      } catch (e) {
      }
    }
    get._smartBlindCache = v;
    return v;
  }
  smartAttitudeAdjust(from, to, att) {
    if (_status._smartAttCalc) {
      if (!from || !to || from === to) return att;
      // 修168：态度重算期间禁止把原版按真实底牌算出的 rawAttitude 透传出去；
      // 只保留“自己怎么看公开主公”这个合法信息，其余一律 0。
      try {
        if (game && game.zhu && to === game.zhu) {
          const id = from.identity;
          if (id === "fan") return -8;
          if (id === "nei") return 3;
          if (id === "zhu" || id === "zhong" || id === "mingzhong") return 6;
        }
      } catch (e) {
      }
      return 0;
    }
    if (!from || !to || from === to || lib.smartAI === false) return att;
    // 方案1.5：基底清零，但两个"公开事实"必须留下 —— 真人也知道这两件事：
    //   ① 主公身份在 identity 模式全场公开（ai.shown(主公)=1），"我怎么看主公"由我自己的身份唯一决定；
    //   ② 自己的身份自己知道（from===to 已在上面早退）。
    // r2184~r2186 实测：连主公一起清零后，反贼对主公态度恒为 0（r2186 的 34 次快照里 25 次 0.00），
    // 没人去推主公 → 局局拖到 600 秒上限、局均 23.7 轮收不了场，同阵营顺拆还翻了 4 倍。
    if (get.smartBlind()) {
      let keepZhu = false;
      try {
        keepZhu = !!(game && game.zhu && to === game.zhu);
      } catch (e) {
        keepZhu = false;
      }
      if (!keepZhu) att = 0;
    }
    let key = "";
    // 修195：态度缓存键改跟身份引擎版本与帮主记录走，不再调用 smartBeliefKey（信念引擎不参与敌我判断）。
    try {
      const engA195 = get.smartIdEngine();
      key = (from.playerid || from.name || "?") + "@" + ((engA195 && engA195.ver) || "") + "|" + ((game && game._smartZhuHelpRev) || 0);
    } catch (e195a) {
      key = "";
    }
    const store = get._smartAttCache || (get._smartAttCache = { key: "", map: new Map() });
    if (store.key !== key) {
      store.key = key;
      store.map.clear();
    }
    const ck = (from.playerid || from.name) + ">" + (to.playerid || to.name) + "|" + att;
    if (store.map.has(ck)) return store.map.get(ck);
    _status._smartAttCalc = true;
    let out;
    try {
      out = get.smartAttitudeAdjustInner(from, to, att);
    } catch (e) {
      out = att;
    } finally {
      _status._smartAttCalc = false;
    }
    if (store.map.size > 4000) store.map.clear();
    store.map.set(ck, out);
    return out;
  }
  smartAttitudeAdjustInner(from, to, att) {
    if (get.smartHookLog) get.smartHookLog();
    if (lib.smartAI === false || !from || !to || from === to) return att;
    if (!game || !game.zhu) return att;
    const idFrom = from.identity;
    // 3.0.54：身份定性引擎优先。只要引擎按公开行为定出了对方身份，主忠/反贼的态度直接按
    // 定性给锚点（反=−8、忠=+4.5、内=−3.2），不再让旧的排行/软队友/取证细则把结论拉回去。
    // 推不出来（待定）才走下面的旧细则。
    // 修143：反清完后，新点名（修130/141/142）优先于身份引擎的定性锚点。
    // rpc0378：主 雁翎孙策 对真内 族荀淑 恒 +4.50（引擎把他定性成忠），点名虽然触发 1511 次，
    // 每次都被这个 +4.5 盖掉；主从第 100 轮起把决斗/万箭/雷杀/酒一张张弃掉，耗到第 120 轮才收人。
    // 只在「反完全清空 ＋ 这个人正是点名结果 ＋ 主忠侧视角」时压到 −5，其余一概照旧。
    try {
      const idFrom143 = from.identity;
      if ((idFrom143 === "zhu" || idFrom143 === "zhong" || idFrom143 === "mingzhong") && to !== game.zhu) {
        let fans143 = 99;
        try {
          fans143 = get.smartFansLeft(from);
        } catch (e143) {
          fans143 = 99;
        }
        if (fans143 <= 0) {
          let lock143 = null;
          try {
            lock143 = get.smartRankNei(from);
          } catch (e143) {
            lock143 = null;
          }
          if (lock143 === to) {
            get.smartBump("neiAnchor143");
            return -5;
          }
        }
      }
    } catch (e143) {
    }
    const anchor54 = get.smartIdAnchor(from, to);
    if (anchor54 != null) return anchor54;
    const isMainId = (id) => id === "zhu" || id === "zhong" || id === "mingzhong";
    const idTo = get.smartKnowId(from, to);
    // 修87（重做）：底牌不进态度。除了主公（身份全场公开）和已经知彼/亮明/阵亡公开的人，
    // 其余人一律从 0 起算，只让公开行为（打谁、帮谁、给谁牌）加减分。
    // 张角(反) 对标乐进(内、全程装忠) 的 −1.90 就是这里漏出去的：乐进一次没打过反，
    // 反却先按底牌"他是内"扣了立场分，再叠到 −1.9，然后被"缓手"卡住不敢收人。
    const pubZhu87 = !!(game && game.zhu && to === game.zhu);
    if (!idTo && !pubZhu87) att = 0;
    // 修195（用户口径）：身份未明的目标不再用信念引擎后验扣态度——未定按中性 0，
    // 内奸视角的敌友只认身份引擎已定性结论（idTo 已由 smartKnowId→smartIdRoleOf 给出）。
    // 修96：阵营大于私仇。已确认的排行队友给正分保底，一次摩擦不能把他打成敌人；
    // 未确认的排行队友（攻击分还没攒够）只标记，最后把态度夹到 0，摩擦不能打穿同伙档。
    let rankSoftMate96 = false;
    if (idFrom !== "nei") {
      const hardMate = get.smartIsMate(from, to, true);
      if (hardMate) {
        const baseMate = isMainId(idFrom) ? (idFrom === "zhu" ? 4 : 2.5) : 3.2;
        get.smartBump("campMateFloor");
        return Math.max(att, baseMate);
      }
      if (get.smartIsRankMate(from, to, false)) rankSoftMate96 = true;
    }
    // 修121：原来的修106「最后一块盾牌」硬闸门并入 smartNeiProfit 的收人头惩罚：
    // 把某边打空、另一边还剩 ≥2 人时收益直接 −1.6，态度自然抬起来，不必再单独 return。
    // 修121：内奸站位改成纯收益判断。旧写法是"人数标签说该压哪边，就对那一边统一 −2.5"，
    // 标签错位时会砍错人（该收的壮汉不动、去碰没价值的一边）。现在逐目标算收益：
    // 打他有利（收益正）就压态度，打他是帮别人（收益负）就抬态度自己护着。
    if (idFrom === "nei" && idTo) {
      let nb131 = null;
      try {
        nb131 = get.smartNeiBalance(from);
      } catch (e) {
        nb131 = null;
      }
      const mainAlive131 = nb131 && nb131.mainAlive || 0;
      const rebelAlive131 = nb131 && nb131.rebelAlive || 0;
      // 修131（内奸）：主公是内奸必须留到单挑的资产。只要还没到"主忠明显领先、主公血厚"的
      // 可压窗口（smartNeiMayHitZhu），对主公一律维持正分，不许拿火攻/强袭这类去打主公。
      // 3.0.67 日志A：李典(内) 第1轮火攻藤甲主公，4 反满编时自毁城墙。
      if (to === game.zhu) {
        let mayHit131 = false;
        try {
          mayHit131 = get.smartNeiMayHitZhu ? !!get.smartNeiMayHitZhu(from, to) : false;
        } catch (e) {
          mayHit131 = false;
        }
        if (!mayHit131) {
          get.smartBump("neiProfitHold");
          return 4.5;
        }
      }
      let neiPF = 0;
      try {
        neiPF = get.smartNeiProfit ? get.smartNeiProfit(from, to) : 0;
      } catch (e) {
        neiPF = 0;
      }
      // 修131：反比主忠多 = 反领先，打反就是平衡局势（4 反 3 主忠的开局理应帮主忠这边）；
      // 主忠已经没人了则只剩清反一条路，更不能再护反。
      if (idTo === "fan") {
        if (mainAlive131 <= 0) neiPF = Math.max(neiPF, 1.0);
        else if (rebelAlive131 > mainAlive131) neiPF = Math.max(neiPF, 0.7);
      }
      if (neiPF > 0) {
        get.smartBump("neiProfitPush");
        att -= Math.min(4, neiPF * 2.2);
      } else if (neiPF < 0) {
        get.smartBump("neiProfitHold");
        att += Math.min(4, -neiPF * 1.6);
      }
    }
    if (!idTo) {
      let ev = 0;
      try {
        ev = get.smartStance(to);
      } catch (e) {
        ev = 0;
      }
      let hit = false;
      try {
        hit = get.smartHitMe(from, to);
      } catch (e) {
        hit = false;
      }
      // 修36：没打中的攻击只算“提防”；打完之后对方反手对敌出手的，算配合
      let soft = false, comboHit = false, sellHit = false;
      try {
        if (!hit) {
          soft = get.smartSoftHit(from, to);
          comboHit = get.smartComboHit(from, to);
        } else {
          sellHit = get.smartSellHit(from, to);
          // 卖血白名单的例外：这人正是当前内奸嫌疑最大的那个，就别按“配合”洗白了
          if (sellHit) {
            try {
              if (get.smartNeiSuspect(from) === to) sellHit = false;
            } catch (e) {
            }
          }
        }
      } catch (e) {
        soft = false;
        comboHit = false;
        sellHit = false;
      }
      let evd0 = null;
      try {
        evd0 = get.smartNeiEvidence(to, from);
      } catch (e) {
        evd0 = null;
      }
      // 修64：定向控制牌也算敌意证据，别让"只用顺/拆/乐/兵"的人被当路人（0 分放行）。
      let dirHit = false, dirMain = 0;
      try {
        dirHit = !!get.smartDirHit(from, to);
        dirMain = get.smartDirMain(to) || 0;
      } catch (e) {
        dirHit = false;
        dirMain = 0;
      }
      // 修58：内奸不能在这里提前放行。原来"没打过我的人"直接原样返回（内奸对未明身份基本是 0），
      // 护忠/压反的天平根本没机会算，选目标时就只剩"砍他一刀的收益"这一个数。
      // r20261210-223753 第5轮：反贼 4 个全在、主忠只剩 1 血曹操，袁绍(内) 却用【杀】补掉 1 血诸葛亮(忠)，
      // 诸葛亮一死，曹操当轮就被四个反贼围死——内奸自己把最后一块盾牌拆了。
      // 修60：反贼的"队友认领"要抢在这个提前返回前面，否则零证据的人 0 分直接放行
      let fanMate60 = false;
      let fanHardMate96 = false;
      if (idFrom === "fan") {
        // 修96：反贼同伙＝行为排行里的队友（硬确认/未确认两档），主公恒非同伙
        try {
          fanMate60 = get.smartIsRankMate(from, to, false);
          fanHardMate96 = get.smartIsRankMate(from, to, true);
        } catch (e) {
          fanMate60 = false;
          fanHardMate96 = false;
        }
        if (to === game.zhu) {
          fanMate60 = false;
          fanHardMate96 = false;
        }
        // 修110：反贼配额已经打满（自己 + 已露面的反 = 配比表人数），剩下的人只可能是主忠内。
        // 以前这里会被「排行软队友」夹回 0：黄月英对孙坚/张昭、陆逊对曹操/标甘夫人全是 0.00，
        // 手里有杀却一个都打不出去，弃牌后还被内奸取证记成「弃攻击牌不打人」，反过来被认定成内。
        // 现在配额满就直接按敌人处理；只有明显在打主公的人（那是同伙）才留手。
        if (idFrom === "fan" && to !== game.zhu && !fanHardMate96) {
          let fl110 = 99;
          try {
            fl110 = get.smartFanUnseen(from);
          } catch (e) {
            fl110 = 99;
          }
          let kid110 = null;
          try {
            kid110 = get.smartKnowId(from, to);
          } catch (e) {
            kid110 = null;
          }
          if (fl110 <= 0 && kid110 !== "fan") {
            // 修127：smartFanUnseen 数「已露面反」时用的是 knowId==='fan' || smartIsMate 两条，
            // 这里却只认 knowId —— 同一个人一边被算进反贼配额（unseen 因此归零），
            // 一边又被当成「配额外只能是主忠内」直接 −3.2打。rpc0225 里吉本/PE钟会/丑牛
            // 三家反把真反贼杨芷围杀掉，就是这条（该局「反配额满转敌」触发 36 次）。
            // 两处统一口径：排行认过的同伙同样不能按配额外敌人处理。
            let mate110 = false;
            try {
              mate110 = !!get.smartIsMate(from, to, true);
            } catch (e) {
              mate110 = false;
            }
            if (mate110) {
              get.smartBump("fanMate");
            } else {
              let proMain110 = false;
              try {
                proMain110 = !!get.smartSkillHitMain(to) ||
                  (get.smartAtkMain(to) || 0) >= 1 ||
                  ((get.smartHurtMain(to) || {}).dmg || 0) > 0 ||
                  (get.smartDirMain(to) || 0) >= 1;
              } catch (e) {
                proMain110 = false;
              }
              if (!proMain110) {
                // 修152b（用户口径）：反配额满后剩余未知者不再直接 −3.2 当敌人，保持中性交给态度/收益
                get.smartBump("fanQuotaFullSkip");
              }
            }
          }
        }
      }
      // 修96：反贼清空后，排行认定的明确内奸直接给负态度（锁定击杀，不再算态度细节）
      if (isMainId(idFrom) && to !== game.zhu) {
        let fansLeft63 = 99;
        try {
          fansLeft63 = get.smartFansLeft(from);
        } catch (e) {
          fansLeft63 = 99;
        }
        // 修138：点名不再要求"反已清完"。修130 的清完点名照旧 −5；
        // 修138 的残局提前点名给 −3.4——够过"身份未明缓手"线，但压不过真反（−8），
        // 主忠不会为了追内把反放掉。
        if (get.smartRankNei(from) === to) {
          const v138 = get.smartRankView96(from);
          const strong138 = fansLeft63 <= 0 || !!(v138 && v138.neiClear);
          get.smartBump(strong138 ? "neiLockHit" : "neiEarly138");
          return Math.min(att + ev * 2, strong138 ? -5 : -3.4);
        }
      }
      // 修67-早退：技能打人的证据同样算"有线索"，不能因为 useCard/damage 都是空的就原样放行。
      let skillMain67 = false;
      try { skillMain67 = !!get.smartSkillHitMain(to); } catch (e) { skillMain67 = false; }
      // 修93：他打过"我这边的人"——这条证据必须参与早退判断，否则永远算不到。
      let mateHurt93 = false;
      try {
        mateHurt93 = !!get.smartHitMyMate(from, to);
      } catch (e) {
        mateHurt93 = false;
      }
      // 修95：他打过主公（含拆/顺/乐/兵/技能打主）。这条硬证据必须在早退闸门之前算出来，
      // 原来只在下面的 M 分支里算，零证据的人先被 `return att` 放走，−5 永远执行不到——
      // 3.0.34 六局里"打反明证"还是 0、"同阵营出手"反而升回 2.00/局，就是这个原因。
      let hMain95 = { dmg: 0, ctrl: 0 }, dMain95 = 0;
      try {
        hMain95 = get.smartHurtMain(to) || { dmg: 0, ctrl: 0 };
      } catch (e) {
        hMain95 = { dmg: 0, ctrl: 0 };
      }
      try {
        dMain95 = get.smartDirMain(to) || 0;
      } catch (e) {
        dMain95 = 0;
      }
      // 修95：证据分级。伤害/技能/杀类 = −5（明确跳反）；只拆/顺/乐/兵 = −1.5（提防，不是死敌）。
      // rpc0120 教训：曹仁(忠)帮主公拆判定区的乐，被记进 ctrl 后直接判 −5，
      // 孙权一怒之下连打 9 手把自家忠臣砍了——一次误记就变死敌，这个档位必须拆开。
      const hardMain95 = (dMain95 >= 1 || (hMain95.dmg || 0) >= 1 || skillMain67);
      const ctrlMain95 = (!hardMain95 && (hMain95.ctrl || 0) >= 1);
      // 修97：第三档——"对主公/主忠出过攻击牌但没打掉血"（被闪、被无懈、被护驾）。
      // 主公身份全场公开，朝他出杀/决斗/火攻就是明着跳反；过去这一档只记进 atk 不计分，
      // 孙尚香两轮杀主公，公孙瓒(忠) 对她的态度仍是 +0.80，手里两张杀全弃。
      let atkMain97 = 0;
      try { atkMain97 = get.smartAtkMain(to) || 0; } catch (e) { atkMain97 = 0; }
      // 修97d：他正在打我们这边（真掉血，且打我方的伤害明显多于打对面）——
      // 反没清完、内奸还没点名的时候也要能还手，否则内奸可以白打忠臣/反贼。
      let hitOur97 = false;
      try {
        hitOur97 = !!get.smartHitOurSide(from, to);
      } catch (e) {
        hitOur97 = false;
      }
      if (!ev && !hit && !soft && !dirHit && !skillMain67 && !mateHurt93 && !hardMain95 && !ctrlMain95 && !(atkMain97 >= 1) && !hitOur97 && !(evd0 && evd0.score >= 2)) {
        if (idFrom !== "nei" && !fanMate60) return att;
      }
      let add = 0;
      let shieldLoyalNow = false; // 修58：供后面的"1 血护盾"守卫判断当前是不是反贼领先
      const neiFrom = idFrom === "nei";
      let neiSpare = false;
      if (isMainId(idFrom)) {
        add = 0; // 修205：未定目标不再按回溯立场分压负，只保留打主/打我方的硬证据扣分
        // 修100：反贼没清完时，主忠的第一任务是打反，不是"清理可疑的内奸"。
        // r0805 实测：孙策(主) 第4轮对孙尚香(内) 给出 −6.70，就是 ev(−1.675)×4 打出来的；
        // 同一局主公还按 −3.20 去砍忠臣刘备（刘备只跟袁术互殴过）。现在只有"真掉过血"的
        // 硬账（打主 / 打我方）允许把态度压进敌档，其余嫌疑/立场分最多到 −1.6。
        let allyScuffle100 = false;
        try {
          allyScuffle100 = !!get.smartIsMate(from, to, true) || (get.smartHelpMain(to) || 0) >= 2 || (get.smartLoyalFight(to) || 0) > 0;
        } catch (e) {
          allyScuffle100 = false;
        }
        const hitOurHard100 = !!hitOur97 && !allyScuffle100;
        // 修92：只看别人的出牌也能辨敌我。黄盖两次【杀】主公、顺拆主公、给主公贴乐，
        // 蔡琰(忠) 对他的态度却只有 −2.00——正好卡在「身份未明缓手 −2.5」之上，
        // 于是她手里收益 16.51 的杀、9.06 的决斗一次都没打出去，四个回合全是空过。
        // 打主公（含技能打主公）是全场可见的硬证据，主忠视角直接按对立面 −5 记。
        // 修95：这里直接复用早退闸门前算好的 hardMain95 / ctrlMain95，
        // 不再重复扫描一遍账本。控制牌只降 1.5，别把一次拆判定区记成死敌。
        if (hardMain95 || ctrlMain95 || atkMain97 >= 1) {
          add = Math.min(add, hardMain95 ? -5 : atkMain97 >= 1 ? -3.2 : -1.5);
          try {
            get.smartBump("eviAntiMain");
          } catch (e) {
          }
        }
        // 修97d：他正在实打实地打我们这边（比如内奸打忠臣），可以还手。
        if (hitOur97) {
          if (allyScuffle100) {
            // 修100：刘备(忠) 砍袁术(忠) 这种友军互殴，不能按"正在打我方"记成 −3.2 敌证；
            // 他自己有仁德送主的表忠账，主公/忠臣都不该因此把他当反贼砍。
            try {
              get.smartBump("allyScuffle");
            } catch (e) {
            }
          } else {
            add = Math.min(add, -3.2);
            try {
              get.smartBump("hitOurSide97");
            } catch (e) {
            }
          }
        }
      }
      else if (idFrom === "fan") {
        add = -ev * 4;
        // 修98：反贼的"同伙"不能凭全局行为倾向分翻正。
        // 倾向分是全场混合信号（忠臣放过一张南蛮、给反贼递过一张牌，都能把它压成负数），
        // 直接 −ev×4 就会把忠臣认成队友：12-12 那局姜维(反) 对忠臣鲁肃给出 +3.20，
        // 对真正在打主公的华佗反而判 −4.00，最后一张雷杀把自己人打死。
        // 现在正分必须有"他确实朝主忠动过手"的硬证据（伤害/攻击主/技能打/控主/拆顺）。
        if (add > 0 && !(hardMain95 || atkMain97 >= 1 || ctrlMain95 || skillMain67)) {
          add = 0;
          try {
            get.smartBump("fanNoEviMate");
          } catch (e) {
          }
        }
        // 修96：只有已确认的排行队友给正分；未确认的不加成，最后夹 0 防摩擦打穿
        if (fanHardMate96) {
          add = Math.max(add, 3.2);
          try {
            get.smartBump("fanMate");
          } catch (e) {
          }
        }
        // 修64：他刚用顺手/拆/乐/兵糊过我——这是主忠才会做的事，不能按 0 分路人放走。
        // 方案1.5：已经打过主公的（fanMate60）是硬证据队友，一张控制牌的摩擦不能把队友判成敌人，
        // 否则两个反贼互顺一手就各自 -2.4，滚成 r2184 那种同伙对拆。
        if (dirHit && !(get.smartBlind() && fanMate60)) {
          add = Math.min(add, -2.4);
          try {
            get.smartBump("fanCtrl");
          } catch (e) {
          }
        }
        // 修87：他公开地帮过主（救主 / 递牌给主 / 无懈保主）就是对立面，
        // 和底牌里他是忠还是内无关。这样"装忠的内"只要有动作就能被合法识别。
        if (!fanMate60 && get.smartFanSeesLoyal(to)) {
          add = Math.min(add, -1.8);
          try {
            get.smartBump("fanSeesLoyal");
          } catch (e) {
          }
        }
        // 修97b：公开往主忠手里送过 ≥2 张牌（仁德/好施/遗计/节命）＝主忠打手，不再当 0 分路人。
        // 刘备(内)把牌喂给主公和忠臣，反贼眼里必须变成敌人；这条只看动作，不碰底牌，
        // 所以"内奸装忠"也照样会被抓出来。
        let helpM97 = 0;
        try {
          helpM97 = get.smartHelpMain(to) || 0;
        } catch (e) {
          helpM97 = 0;
        }
        if (!fanMate60 && helpM97 >= 2) {
          add = Math.min(add, -5);
          try {
            get.smartBump("eviHelpMain");
          } catch (e) {
          }
        }
        // 修97d：他正在实打实地打我们这边（比如内奸打反贼队友），可以还手。
        // 只放过"未确认"的排行队友；已经确认是反贼同伙的，一次对喷不翻脸（修93 的老账）。
        if (!fanHardMate96 && hitOur97) {
          add = Math.min(add, -3.2);
          try {
            get.smartBump("hitOurSide97");
          } catch (e) {
          }
        }
        // 修92：真打过反的人（诸葛亮两次杀/决斗黄盖、还给黄盖上乐），对反贼就是明确敌人。
        // 原来只扣到 −1.8/−2.0 这一档，正好卡在「身份未明缓手 −2.5」之上，反贼攥着杀一张不出。
        // 修93：只凭"他砍过我队友一次"不能直接判成对立面。
        // 郭嘉顺手牵了董卓（同伙）一下，孙权就把郭嘉按 −5.4 打成死敌，反过来郭嘉也给孙权 −5.4，
        // 一局里两个反贼互砍到死——阵营大于私仇，摩擦只作弱证据（−1.5）。
        if (!fanMate60) {
          let lf92 = 0;
          try {
            lf92 = get.smartLoyalFight(to) || 0;
          } catch (e) {
            lf92 = 0;
          }
          if (lf92 > 0) {
            add = Math.min(add, -5);
            try {
              get.smartBump("eviLoyalFight");
            } catch (e) {
            }
          } else if (mateHurt93) {
            // 修110：真打过我同伙的，不能只记一次「摩擦 −1.5」。
            // −1.5 落在「身份未明缓手」之上，反贼算完还是不敢还手，孙坚/曹操这类人整局白打。
            add = Math.min(add, -2.6);
            try {
              get.smartBump("fanRetaliate");
            } catch (e) {
            }
          }
        }
        // 修93：反贼配额已经打满（4 个反全都有下落），场上除主公外不可能是同伙，
        // 这时候"没有明确目标"就不成立了——手里有杀就该往外打，不许整回合弃牌。
        // 修104：改成用 smartFanUnseen（配额 − 已露面反数，含自己/行为确认/已阵亡），
        // 原来拿 smartFansLeft（已知活反数）判断，"已认出的反越多"它越大，配额满时反而不触发。
        if (!fanMate60 && to !== game.zhu) {
          let fl104 = 99;
          try {
            fl104 = get.smartFanUnseen(from);
          } catch (e) {
            fl104 = 99;
          }
          if (fl104 <= 0) {
            add = Math.min(add, -3);
            try {
              get.smartBump("fanSweep93");
            } catch (e) {
            }
          }
        }
        // 修95 熔断：反贼内斗的自我放大循环（A 打 B → B 的"立场/表忠"被记成帮主 →
        // 全体反贼都把 B 当忠臣 → 一起打 B → B 的立场更正）必须在这里切断。
        // 判定很硬：既没真打疼主公、也没打过已亮明反贼、也没公开帮主的人，
        // 对反贼最多是"摩擦 −1.5"（他打过我）或"路人 −2.2"（可以小打），绝不到 −5 死敌档。
        // rpc0121：孙坚↔夏侯渊 双向从 +4.75 一路滚到 −5.85/−4.50，一局互砍 7 手。
        if (!fanMate60 && to !== game.zhu) {
          let fDmg95 = 0, fSkill95 = false, fLoyal95 = 0;
          try { fDmg95 = (get.smartHurtMain(to) || {}).dmg || 0; } catch (e) { fDmg95 = 0; }
          try { fSkill95 = !!get.smartSkillHitMain(to); } catch (e) { fSkill95 = false; }
          try { fLoyal95 = get.smartLoyalFight(to) || 0; } catch (e) { fLoyal95 = 0; }
          if (fDmg95 <= 0 && !fSkill95 && fLoyal95 <= 0 && helpM97 < 2 && !hitOur97 && !mateHurt93) {
            // 修97b：他一直在公开帮主（比如仁德连着送牌），这条摩擦上限不许把他按回 −2.2
            let st97 = 0;
            try { st97 = get.smartStance(to) || 0; } catch (e) { st97 = 0; }
            if (st97 < 0.5) {
              add = Math.max(add, -2.2);
              if (hit || dirHit) add = Math.max(add, -1.5);
            }
            try {
              get.smartBump("fanFrictionCap");
            } catch (e) {
            }
          }
        }
        // 修98：反贼的硬事实是「谁在打主忠」。只要他公开打过主忠（真伤害 / 朝主出过攻击牌 /
        // 技能打主 / 控主），就不许被反贼判成敌人——哪怕他顺手打过某个反贼、哪怕倾向分被
        // "打忠"这一笔污染成正数。12-12 那局华佗整局在砍孙权和鲁肃，姜维(反) 却判他 −4.00
        // 一刀雷杀，就是"打忠被算成表忠"的连锁后果。
        if (to !== game.zhu && (hardMain95 || atkMain97 >= 1 || ctrlMain95 || skillMain67)) {
          if (add < 1.5) {
            add = 1.5;
            try {
              get.smartBump("fanMate");
            } catch (e) {
            }
          }
        }
      }
      else if (neiFrom) {
        // 修121：内奸对未明身份的人，不再按"人数天平标签"分立场，改成纯收益期望。
        // 先用信念概率算"他若是主忠 / 若是反"各值多少，再按概率加权成一条收益线，
        // 收益为正说明打他对自己夺冠有利，就压态度；为负说明打了是帮别人，就抬起来护着。
        att = 0;
        let nb = get.smartNeiBalance(from) || { bias: 0, rebelAlive: 0, mainAlive: 0 };
        if (to === game.zhu) {
          // 主公身份公开，直接按收益算，不再看人数标签
          let pfZ = 0;
          try { pfZ = get.smartNeiProfit(from, to); } catch (e) { pfZ = 0; }
          add = -pfZ * 1.5;
          if (pfZ <= -0.2) get.smartBump("neiZhuHold");
          else if (pfZ >= 0.5) get.smartBump("neiZhu");
        } else {
          let sideT195 = "";
          try {
            const r195 = get.smartIdRoleOf ? get.smartIdRoleOf(to) : "";
            if (r195 === "fan") sideT195 = "F";
            else if (r195 === "zhu" || r195 === "zhong" || r195 === "mingzhong") sideT195 = "M";
          } catch (e195n) { sideT195 = ""; }
          if (!sideT195) {
            // 修195（用户口径）：身份引擎未定的目标按中性 0，不再用 smartBelief 后验概率加权收益。
            add = 0;
          } else {
            let pf = 0;
            try { pf = get.smartNeiProfit(from, to, sideT195); } catch (e195p) { pf = 0; }
            add = -pf * 2.2;
            if (pf > 0.15) get.smartBump("neiProfitPush");
            else if (pf < -0.15) {
              get.smartBump("neiProfitHold");
              neiSpare = true;
              if (pf <= -0.3) shieldLoyalNow = true;
            }
          }
        }
      }
      let back = false;
      try {
        back = get.smartHitMe(to, from);
      } catch (e) {
        back = false;
      }
      if (comboHit) {
        // 配合：他先朝我扔一下、我闪了才对敌出手（雷击/刚烈/遗计这类）——不但不记仇，还该记一笔好
        add += 0.8;
      } else if (hit) {
        // 内奸不能因为挨一下就把“盾牌”记死，报复上限压到 1.5
        if (neiFrom) add -= back ? 0.8 : 1.5;
        else if (sellHit) add -= back ? 0.6 : 1.5;
        else {
          // 修66：对方打过已亮明的反贼（表忠硬证据），一次误伤只扣 2.5
          let pen = 5;
          try {
            if (get.smartLoyalFight(to) > 0) {
              pen = 2.5;
              get.smartBump("loyalDef");
            }
          } catch (e) {
          }
          // 方案1.5：盲模式下已经打过主公的队友误伤我一次，只当摩擦（0.8），不许升格成死敌
          try {
            if (pen === 5 && get.smartBlind() && fanMate60) {
              pen = 0.8;
              back = true;
              get.smartBump("blindMateGrace");
            }
          } catch (e) {
          }
          add -= back ? 1.5 : pen;
        }
      } else if (soft) {
        // 修36：朝我扔了杀、但没打中：只是“提防”，不能当“结仇”（原来一律按 -5 算，
        // 结果忠臣为了让张角发动雷击砍主公一下，主公转头就把忠臣当反贼砍了）
        if (neiFrom) add -= 0.3;
        else add -= back ? 0.2 : 0.5;
      } else if (dirHit) {
        // 修64：不用杀、改用顺手/拆/乐/兵糊过来，当事人一样清楚这是敌意。
        if (neiFrom) add -= 0.4;
        else add -= back ? 0.6 : 3;
      }
      // 修205（用户口径）：删除旧内奸嫌疑/旧账本回溯支路（smartTraitorScoreExcluding /
      // smartNeiSuspect / smartTraitorParts.giftF / smartNeiEvidence 的"未定"兜底扣分）。
      // 主忠对未定目标只按硬证据（打主/打我方）与收益估值决定，不再被嫌疑分压负。
      // 修58：反贼领先时"留盾牌"只管主忠那一侧；这时候 1 血的反贼正是该收的人，
      // 不能被这条守卫反过来保下来（否则内奸在反贼满编时反而一个都不敢动）。
      if (neiFrom && neiSpare && !(shieldLoyalNow && ev <= -0.25) && typeof to.hp === "number" && to.hp <= 1 && ev < 0.25 && ev >= -0.4) {
        // 目标残血、又不像敌对一方：这一刀下去等于自断盾牌
        get.smartBump("neiShield");
        get.smartBump("neiLoyalSave");
        return Math.max(att + add, 4.5);
      }
      // 修96：反贼清完后，明确内奸锁定为负；未确认的排行队友摩擦夹到 0，不互打。
      if (isMainId(idFrom)) {
        if (get.smartRankNei(from) === to) {
          get.smartBump("neiLockHit");
          return Math.min(att + add, -2.5);
        }
        // 真挨过他打的保留敌意（是否出手由 smartCampGate 按"最强/补刀"再拦一道）
        if (hit && !comboHit && !sellHit) {
          get.smartBump("neiHoldHit");
          return att + add;
        }
        // 修97：有"打主/打忠"的硬账（真伤害 −5、对主出过攻击牌 −3.2、拆顺乐兵 −1.5）时，
        // 一律不许被下面的"陌生人弱档"抬成正分。这是 r22:26 的病根：李典/庞德雷杀主公，
        // 主公对他们的态度却是 +1.60（−1.60 被 floor 直接翻正），整局一个反都没打；
        // 忠臣吕布 1 血看着四个反弃杀，也是同一条 floor。
        // 修100：反贼没清完时，只有"真掉血"的硬账（打主掉血 / 打我方掉血）允许把人压进敌档；
        // 仅"对主出过攻击牌被闪""一次拆顺"这类擦边证据，加上内奸嫌疑分，最多压到 −1.6——
        // 达不到 −2.5 的缓手线，主公就不会在反还在时转头打压内奸/忠臣。
        try {
          if (get.smartFansLeft(from) > 0 && !hardMain95 && !hitOurHard100) {
            if (add < -1.6) {
              add = -1.6;
              get.smartBump("preClearHold");
            }
          }
        } catch (e) {
        }
        if (hardMain95 || atkMain97 >= 1 || ctrlMain95 || hitOur97) {
          get.smartBump("mainEviHold97");
          return att + add;
        }
        if (rankSoftMate96) {
          get.smartBump("rankMateHold96");
          return Math.max(att + add, 0);
        }
        // 其余路人维持陌生人弱档：不送牌、不主动打
        const floor = idFrom === "zhu" ? 1.6 : 0.8;
        if (att + add < floor) {
          get.smartBump("neiHoldWeak");
          return floor;
        }
      }
      if (rankSoftMate96) {
        get.smartBump("rankMateHold96");
        return Math.max(att + add, 0);
      }
      return att + add;
    }
    if (isMainId(idFrom) && isMainId(idTo)) {
      const floor = idTo === "zhu" || idFrom === "zhu" ? 4 : 2;
      if (att < floor) att = floor;
    }
      if (idFrom === "nei" && idTo !== "nei") {
        // 修121：已知身份的内奸站位也改成纯收益，删掉"主忠领先就压忠、反贼领先就护忠"那套标签。
        // 每一步只看：打他之后自己夺冠的期望涨了还是跌了；态度就是收益的镜像。
        att = 0;
        let pfN = 0;
        try {
          pfN = get.smartNeiProfit(from, to);
        } catch (e) {
          pfN = 0;
        }
        let out = -pfN * 2.2;
        // 修134（用户口径）：内奸不杀主公＝在内奸这边表忠，所以"打我"本质上就是"打主忠"，
        // 打我的人就是反。这条不再被纯收益清零：真掉过血的直接压进敌档（−3.0，过"身份未明缓手"线），
        // 只糊过定向牌的压到 −2.6，被打一次但没掉血压到 −1.6。已认定的忠臣仍保留 −0.8 的宽容（可能是误伤）。
        let h134 = false, s134 = false, d134 = false;
        try { h134 = !!get.smartHitMe(from, to); } catch (e134) { h134 = false; }
        if (!h134) {
          try { s134 = !!get.smartSoftHit(from, to); d134 = !!get.smartDirHit(from, to); } catch (e134) { s134 = false; d134 = false; }
        }
        if (h134) {
          out = Math.min(out, idTo === "zhong" ? -0.8 : -3.0);
          try { get.smartBump("neiHitBack"); } catch (e134) {
          }
        } else if (d134) {
          out = Math.min(out, idTo === "zhong" ? -0.4 : -2.6);
          try { get.smartBump("neiHitBack"); } catch (e134) {
          }
        } else if (s134) {
          out = Math.min(out, idTo === "zhong" ? -0.2 : -1.6);
        }
        if (pfN > 0.15) get.smartBump("neiProfitPush");
        else if (pfN < -0.15) get.smartBump("neiProfitHold");
        return Math.min(Math.max(out, -4), 4);
      }
    if (idFrom === "fan" && idTo === "nei") {
      const helper = get.smartHelperScore(to);
      if (helper < 2) return att;
      const sit = get.smartSituation(from);
      if (sit >= 0.15) {
        const need = Math.min(1.4, sit * 2.5);
        return Math.min(Math.max(att, 0.8 + need), 2);
      }
      if (sit <= -0.3) {
        return Math.min(att, 0) - 1.5;
      }
      return Math.min(Math.max(att, 0.5), 1.2);
    }
    if (!isMainId(idFrom) || idTo !== "nei") return att;
    let fanAlive = get.smartFansLeft(from);
    const situation = get.smartSituation(from);
    const score = get.smartTraitorScore(to);
    let menace = false;
    try {
      menace = !!get.smartNeiMenace(to, "M", from);
    } catch (e) {
      menace = false;
    }
    if (fanAlive <= 0) return Math.min(att, 0) - 3;
    if (score < 2 && !menace) {
      if (situation <= -0.25) return Math.max(att, 1);
      return Math.max(att, 0.5);
    }
    let severity = Math.min(2.5, (score + (menace ? 1.5 : 0)) / 2.5);
    if (menace) severity = Math.max(severity, 1.6);
    if (situation <= -0.25) {
      if (!menace) {
        const help = Math.min(1.5, -situation * 2.5);
        return Math.min(Math.max(att, 0.6 + help), 2);
      }
      return Math.min(att, 0) - severity * 1.5;
    }
    if (situation >= 0.15) return Math.min(att, 0) - severity * 1.5;
    return Math.min(att, 1) - severity * 1;
  }
  /**
   * 出牌阶段：手牌排序里加上"明牌收益"，让 AI 挑真正打得动的方向下手。
   */
  smartOrderMemoryBonus(card, player) {
    if (lib.smartAI === false || !game || !game.players || !player || !card || typeof card !== "object") return 0;
    // 修203：只对真实手牌 Card 生效。技能 ai.order 里常拿 {name:"sha"} 这类 VCard 查基准排序，
    // 不能把当前回合手牌/距离的加减分带进技能自身 order（如天义 get.order({name:"sha"})-1 被连带压成负分）。
    if (get.itemtype(card) !== "card") return 0;
    const name = card.name;
    const counter = { sha: "shan", wanjian: "shan", juedou: "sha", nanman: "sha", huogong: null };
    if (!(name in counter)) return 0;
    let bonus = 0;
    for (const other of game.players) {
      if (!other || other === player || !other.isAlive || !other.isAlive()) continue;
      if (get.attitude(player, other) > 0) continue;
      if (!other.countCards("h")) continue;
      const info = get.smartKnownInfo(other);
      if (!info.count) continue;
      if (name === "juedou") {
        const mySha = player.countCards("h", "sha") || 0;
        const estSha = (info.names.sha || 0) + Math.max(0, (info.size || 0) - (info.count || 0)) * 0.2;
        if (mySha > estSha + 0.5) bonus += 0.7;
        else if (mySha <= estSha) bonus -= 0.5;
        continue;
      }
      if (name === "huogong") {
        const mySuits = {};
        for (const c of player.getCards("h")) {
          if (c.name === "huogong") continue;
          mySuits[get.suit(c) || ""] = 1;
        }
        if (info.cards.some((c) => mySuits[get.suit(c) || ""])) bonus += 0.6;
        // 修25：目标明牌的花色我们一张都跟不上时，火攻打出去只能看牌、弃不了牌
        else if (info.cards.length) bonus -= 0.8;
        // 修33：手里完全没情报时火攻大概率就是"弃一张牌看张牌"，不值
        else bonus -= 0.5;
        // 修33：自己手牌本来就紧，别拿亏手牌的打法去换不确定收益
        if (player.countCards("h") <= 3) bonus -= 0.4;
        // 修33：目标残血时火攻是有意义的补刀，放宽
        if (other.hp <= 1) bonus += 0.6;
        continue;
      }
      const key = counter[name];
      if (info.names[key]) bonus -= 0.5;
      else if (info.cover >= 0.6) bonus += 0.4 + info.cover * 0.4;
    }
    return Math.max(-1, Math.min(1.2, bonus));
  }
  /**
   * 没有手写 ai.order 的牌的兜底估值。
   * 原版对这类牌一律返回 -1，导致扩展牌、新牌永远不会被 AI 使用。
   * 这里按牌的类型和基础收益粗略给分，保证 AI 至少会尝试。
   */
  smartOrderFallback(card, info) {
    if (lib.smartAI === false) return void 0;
    if (typeof card !== "object" || !info || !info.type || info.notarget) return void 0;
    if (info.type === "equip") return 4;
    const ai = info.ai || {};
    const r = ai.result || ai.basic && ai.basic.result || {};
    if (typeof r.target === "number" && r.target < 0) {
      return Math.min(8, 2 - r.target * 2);
    }
    if (typeof r.player === "number" && r.player > 0) {
      return Math.min(8, 2 + r.player * 2);
    }
    return 2;
  }
  /**
   * 单牌之外的组合加成：酒+杀、铁索+属性杀、拆防后接杀、残血留桃。
   * 让 AI 有最基础的两步意识，而不是纯按单张 order 排序。
   */
  /** 规则触发计数：每局挂在 game 上，换局自动清零，导出日志时汇总 */
  smartBump(key) {
    if (get._smartNoBump208 === true) return;
    if (typeof game === "undefined" || !game) return;
    if (!game._smartGuardCount) game._smartGuardCount = {};
    game._smartGuardCount[key] = (game._smartGuardCount[key] || 0) + 1;
  }

  /**
   * 修145：按轮取伤害事件。
   * 引擎的回合记录（_status.globalHistory[i]）只有 cardMove / custom / useCard / changeHp / everything，
   * 没有 damage —— 所有读 r.damage 的地方拿到的一直是空数组（借刀归因 / 离间豁免 / 技能伤害 / AOE 半权全没生效）。
   * 伤害事件实际挂在每个玩家的 actionHistory[i].damage（受击方）与 .sourceDamage（攻击方）上。
   * 这里按受击方取一遍（同一条伤害只出现一次），返回与 useCard 同构的 {source, player, card, num, ...}。
   * 本轮只做数据源 + 影子打点，不改任何判定。
   */
  smartDmgByRound145() {
    let rounds = [];
    try {
      rounds = _status.globalHistory || [];
    } catch (e145) {
      rounds = [];
    }
    const all = (game.players || []).concat(game.dead || []);
    let ahLen = 0;
    let dmgLen145 = 0;
    for (const p145 of all) {
      const ah0 = (p145 && p145.actionHistory) || [];
      ahLen += ah0.length;
      for (const rec0 of ah0) {
        if (rec0 && rec0.damage) dmgLen145 += rec0.damage.length;
      }
    }
    const key145 = (game.roundNumber || 0) + "|" + rounds.length + "|" + ahLen + "|" + dmgLen145;
    if (game._smartDmg145 && game._smartDmg145.key === key145) return game._smartDmg145;
    const byRound = {};
    let total145 = 0;
    let usable145 = 0;
    for (const p145 of all) {
      if (!p145) continue;
      const ah145 = p145.actionHistory || [];
      for (let i145 = 0; i145 < ah145.length; i145++) {
        if (i145 >= rounds.length) continue;
        const rec145 = ah145[i145];
        if (!rec145 || !rec145.damage || !rec145.damage.length) continue;
        for (const evt145 of rec145.damage) {
          if (!evt145 || !evt145.player || evt145.player !== p145) continue;
          if (!byRound[i145]) byRound[i145] = [];
          byRound[i145].push(evt145);
          total145++;
          if (evt145.source && (evt145.num || 1) > 0) usable145++;
        }
      }
    }
    let hpDown145 = 0;
    for (const r145 of rounds) {
      for (const c145 of (r145 && r145.changeHp) || []) {
        if (c145 && (c145.num || 0) < 0) hpDown145++;
      }
    }
    const prev145 = (game._smartDmg145 && game._smartDmg145.total) || 0;
    try {
      if (!game._smartGuardCount) game._smartGuardCount = {};
      if (total145 > prev145) {
        game._smartGuardCount.dmgShadow145 = (game._smartGuardCount.dmgShadow145 || 0) + (total145 - prev145);
      }
      game._smartGuardCount.dmgUsable145 = Math.max(game._smartGuardCount.dmgUsable145 || 0, usable145);
      game._smartGuardCount.dmgHpDown145 = Math.max(game._smartGuardCount.dmgHpDown145 || 0, hpDown145);
    } catch (e145) {
    }
    game._smartDmg145 = { key: key145, byRound: byRound, total: total145, usable: usable145, hpDown: hpDown145 };
    return game._smartDmg145;
  }

  /** 阵营速查：主忠 M / 反贼 F / 内奸 N */
  smartCampOf(p) {
    if (!p || !p.identity) return "?";
    const id = p.identity;
    if (id === "zhu" || id === "zhong" || id === "mingzhong") return "M";
    if (id === "fan") return "F";
    if (id === "nei") return "N";
    return "?";
  }
  /**
   * 五谷丰登 / 桃园结义：这两张是「全场一起拿好处」的牌，收益几乎完全取决于阵营人数。
   * 2026-11-30 第 5 轮日志抓到 26 条「五谷/桃园 用在敌对阵营身上」：反贼给主忠发牌、
   * 反贼给主忠回血、内奸给双方回血，全是白送的收益。这里统一算一个净分。
   */
  smartGroupCardScore(card, player) {
    if (lib.smartAI === false) return 0;
    if (!player || !card || typeof card !== "object") return 0;
    const campOfId = (id) => {
      if (id === "zhu" || id === "zhong" || id === "mingzhong") return "M";
      if (id === "fan") return "F";
      if (id === "nei") return "N";
      return "?";
    };
    const me = campOfId(player.identity);
    if (me !== "M" && me !== "F" && me !== "N") return 0;
    const campOf = (p) => {
      if (p === player) return me;
      const known = get.smartKnowId(player, p);
      if (known) return campOfId(known);
      let att = 0;
      try {
        att = get.attitude(player, p) || 0;
      } catch (e) {
        att = 0;
      }
      if (me === "M") {
        if (att <= -0.5) return "F";
        if (att >= 0.5) return "M";
      } else if (me === "F") {
        if (att <= -0.5) return "M";
        if (att >= 0.5) return "F";
      } else {
        const publicSide = get.smartEvidenceSide(p);
        if (publicSide === "M" || publicSide === "F") return publicSide;
        return "?";
      }
      return get.smartEvidenceSide(p);
    };
    let allyN = 0, foeN = 0, allyHurt = 0, foeHurt = 0;
    for (const p of game && game.players || []) {
      if (!p) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      const c = campOf(p);
      const isAlly = c === me;
      const isFoe = me === "M" ? c === "F" : me === "F" ? c === "M" : c === "M" || c === "F";
      const hurt = p.hp < p.maxHp;
      if (isAlly) {
        allyN++;
        if (hurt) allyHurt++;
      } else if (isFoe) {
        foeN++;
        if (hurt) foeHurt++;
      }
    }
    const zhuHurt = game.zhu && game.zhu.hp < game.zhu.maxHp ? 1 : 0;
    let score;
    if (card.name === "wugu") {
      score = (allyN - foeN) * 6;
      if (foeHurt > 0) score -= Math.min(12, foeHurt * 3);
    } else {
      score = (allyHurt - foeHurt) * 7;
      if (me === "M" && zhuHurt) score += 5;
    }
    if (score < 0) return score <= -12 ? -60 : score - 24;
    if (score === 0) return -14;
    if (score > 8) score = 8;
    return score;
  }
  /**
   * 2026-12-03：无懈可击要不要挡一张"全体受益"的锦囊（五谷丰登 / 桃园结义）。
   * 这两张本质是发牌/回血的牌，人数持平就不该挡；只有敌人明显吃得比自己多才值得无懈。
   * 特例：靠【空城】活着的队友，五谷一发反而破空城，按负收益算。
   * 返回 null＝不干预，数字＝这张牌结算对 viewer 的分（正数＝好事，别无懈）。
   */
  smartWuxieGroup(card, targets, source, viewer) {
    if (lib.smartAI === false || !card || !targets || !viewer) return null;
    const name = card && card.name;
    if (name !== "wugu" && name !== "taoyuan") return null;
    let ally = 0;
    let foe = 0;
    for (const t of targets) {
      if (!t) continue;
      let att = 0;
      try {
        att = get.attitude(viewer, t) || 0;
      } catch (e) {
        att = 0;
      }
      let gain = 0;
      if (name === "wugu") {
        gain = 1;
        try {
          if (t.hasSkill && t.hasSkill("kongcheng") && t.countCards("h") === 0) gain = -0.5;
        } catch (e) {
        }
      } else {
        gain = t.hp < t.maxHp ? 1 : 0;
      }
      if (att >= 0) ally += gain;
      else foe += gain;
    }
    try {
      get.smartBump("wuxieGroup");
    } catch (e) {
    }
    // 修94：五谷是全场 AOE，一张无懈挡不住所有人，不能"凡五谷必挡"也不能"一律放过"。
    // 正确做法是看人：只挡马上要挑牌的敌人，尤其是排在前面的、已经残血的敌人。
    // targets 的顺序就是取牌顺序（使用者先挑，然后按座次往下）。
    if (name === "wugu") {
      let idx = 0, earlyFoe = 0, lowFoe = 0;
      for (const t of targets) {
        if (!t) continue;
        idx++;
        if (idx > 3) break;
        if (t === viewer) continue;
        let att = 0;
        try {
          att = get.attitude(viewer, t) || 0;
        } catch (e) {
          att = 0;
        }
        if (att >= 0) continue;
        // 修202：和修112的 smartWuxieVeto 口径统一——排位加成只算已经在掉血的敌人，满血敌人不因站前两位就被当威胁。
        const thp = typeof t.hp === "number" ? t.hp : 99;
        const tmax = typeof t.maxHp === "number" ? t.maxHp : thp;
        if (idx <= 2 && thp < tmax) earlyFoe++;
        if (thp <= 1) lowFoe++;
      }
      return earlyFoe >= 1 || lowFoe >= 1 ? -2 : 3;
    }
    return ally - foe;
  }
  /**
   * 修105：顺手 / 拆桥 拿队友的白银狮子＝免费给他回 1 血。
   * 白银狮子离开装备区时回复 1 点体力，所以队友残血、自己手里有顺手/拆桥、
   * 距离又够，最划算的一手就是把它拿走：队友回血、防具还落到自己身上，比桃省。
   * 病根（魏延局）：庞统(反) 已经 3 血见底，第 3 轮自己装上白银狮子，
   * 魏延(反) 手里有顺手牵羊、就坐在旁边，却被「同伙不可顺拆」护栏按 −30 否掉，
   * 最后弃牌，庞统下一轮被袁术一刀打进濒死。
   * 返回 0＝不适用；正数＝这一手的估值（越大越该做）。
   * 只对"自己人"生效：敌人身上的狮子照常按偷装备算，不走这条。
   */
  smartLionGift(viewer, target) {
    if (lib.smartAI === false || !viewer || !target || viewer === target) return 0;
    try {
      if (typeof target.getCards !== "function") return 0;
      const eq = target.getCards("e") || [];
      let lion = false;
      for (const c of eq) {
        if (!c) continue;
        let n = c.name;
        try {
          n = get.name(c, target) || n;
        } catch (e) {
        }
        if (n === "baiyinshizi") {
          lion = true;
          break;
        }
      }
      if (!lion) return 0;
      const hp = typeof target.hp === "number" ? target.hp : 99;
      const maxHp = typeof target.maxHp === "number" ? target.maxHp : hp;
      if (hp >= maxHp) return 0;
      let mate = false;
      try {
        mate = get.smartIsMate(viewer, target);
      } catch (e) {
        mate = false;
      }
      if (!mate) {
        let att = 0;
        try {
          att = get.attitude(viewer, target) || 0;
        } catch (e) {
          att = 0;
        }
        mate = att >= 2.0;
      }
      if (!mate) return 0;
      // 残得越狠越急：1 血是救命，2 血是保命，3 血以上只是顺手补一口
      if (hp <= 1) return 9;
      if (hp <= 2) return 6;
      return 3.2;
    } catch (e) {
      return 0;
    }
  }
  /**
   * 修103：无懈可击的阵营闸门——无懈只用来「保自己人」。
   * 病根（曹操局）：张辽(忠) 用火攻打郭嘉(反)，曹操(主) 手里掏出无懈可击，
   * 把自家忠臣的火攻解掉，等于倒过来替反贼挡牌。原版 ai1 只看「受害者态度」
   * 的绝对值（<3 就放手），而反贼被夹制到 0.00 时一路放行；火攻卡自带的
   * ai.wuxie 在态度 0 时乘积也是 0，同样漏判。
   * 这里在 ai1 最前面统一裁决（主忠 / 反贼生效，内奸放行）：
   *   ① 受害方里没有一个是自己人 → 不无懈，不替敌人或路人买单；
   *   ② 施法者是自己人（自家摩擦 / AOE 误伤）→ 不无懈，交给友伤闸门；
   *   ③ 自己受害 / 判定区（乐兵闪电）/ 去解别人的无懈 → 不干预，走原逻辑。
   * 返回 0 = 明确不出无懈；null = 交给原逻辑。
   */
  smartWuxieVeto(map, state) {
    try {
      if (lib.smartAI === false || !map || !map.card) return null;
      const viewer = _status.event && _status.event.player;
      if (!viewer) return null;
      const sv = get.smartSideOf(viewer);
      if (!sv || sv === "N") return null;
      // 修202（五谷嵌套无懈）：响应别人的无懈时，map.card 是 wuxie，真正被反复无懈的是 _source 里的原牌。
      // 这里只按原牌当前这一个人目标（_source.target）的得失算，不拿整张五谷的全部目标净值，
      // 也不写“目标是己方就不无懈”的硬编码：原效果正收益时，反无懈让它失效＝负收益；原效果负收益时再反过来。
      const srcMap202 = map._source;
      if (map.card && map.card.name === "wuxie" && srcMap202 && srcMap202.card &&
        (srcMap202.card.name === "wugu" || srcMap202.card.name === "taoyuan") && srcMap202.target) {
        let val202 = 0;
        try {
          val202 = get.effect(srcMap202.target, srcMap202.card, srcMap202.player, viewer) || 0;
        } catch (e202w) {
          val202 = 0;
        }
        return -val202 * state;
      }
      if (map.isJudge) return null;
      if (state === -1) return null;
      const source = map.player;
      // 修108：五谷丰登/桃园结义不能「一律不出」——一张无懈只替一个目标挡掉，
      // 正确口径是「只对弱的敌人出」：敌方、而且是真快撑不住的那个。
      //   桃园：只挡欠血的敌人（这次回血就是救他的命）；
      //   五谷：挡残血敌人，以及排在前两三位、能先挑牌的敌人（先挑就等于先拿桃先拿闪）。
      // 自己人、路人一律不挡；多个弱敌只挑最弱的一个，不连续倒无懈。
      // 全程只改分数（返回 ai1 的分值），不碰 filterTarget，界面上照样能点。
      const nm108 = map.card && map.card.name;
      if (nm108 === "wugu" || nm108 === "taoyuan") {
        const cand = map.target || null;
        let useIt = false;
        if (cand && cand !== viewer && (typeof cand.isAlive !== "function" || cand.isAlive())) {
          const arr = map.targets && map.targets.length ? map.targets : [cand];
          let best = null;
          let bw = 0;
          for (const q of arr) {
            if (!q || q === viewer) continue;
            if (typeof q.isAlive === "function" && !q.isAlive()) continue;
            let att = 0;
            try {
              att = get.attitude(viewer, q) || 0;
            } catch (e) {
              att = 0;
            }
            if (att >= -0.5) continue;
            const hp = typeof q.hp === "number" ? q.hp : 99;
            const maxHp = typeof q.maxHp === "number" ? q.maxHp : hp;
            let w = 0;
            if (nm108 === "taoyuan") {
              if (hp < maxHp) w = maxHp - hp + (hp <= 2 ? 2 : 0);
            } else {
              const idx = arr.indexOf(q);
              // 修112：排位加成只给"已经在掉血"的敌人。卧龙局四张无懈全砸在一张满血五谷上——
              // 孙策(反)、许褚、张昭、曹操全是 3~4 血，只靠"排在前三位"就拿到 +2 分，
              // 结果忠臣把四张牌（看破）全喂给一张对自己也有收益的五谷。
              w = (hp <= 1 ? 5 : hp <= 2 ? 3 : 0) + (idx >= 0 && idx <= 2 && hp < maxHp ? 2 : 0);
            }
            if (w > bw) {
              bw = w;
              best = q;
            }
          }
          useIt = !!best && best === cand && bw >= (nm108 === "taoyuan" ? 2 : 3);
        }
        if (!useIt) {
          try {
            get.smartBump("wuxieVeto");
          } catch (e) {
          }
          return 0;
        }
        try {
          get.smartBump("wuxieWeakFoe");
        } catch (e) {
        }
        return 6;
      }
      let victims = [];
      if (map.targets && map.targets.length) victims = map.targets.slice();
      else if (map.target) victims = [map.target];
      victims = victims.filter((q) => q && (typeof q.isAlive !== "function" || q.isAlive()));
      if (!source || !victims.length) return null;
      if (victims.indexOf(viewer) >= 0) return null;
      const isFriend = (q) => {
        if (!q) return false;
        if (q === viewer) return true;
        try {
          if (get.smartIsMate(viewer, q, true)) return true;
        } catch (e) {
        }
        let att = 0;
        try {
          att = get.attitude(viewer, q) || 0;
        } catch (e) {
          att = 0;
        }
        return att >= 2.0;
      };
      // ① 受害方没有自己人：这张无懈是替敌人或陌生人挡，纯亏一张牌
      if (!victims.some((q) => isFriend(q))) {
        try {
          get.smartBump("wuxieVeto");
        } catch (e) {
        }
        return 0;
      }
      // ② 施法者是自家人：自家摩擦不掏无懈
      if (isFriend(source)) {
        try {
          get.smartBump("wuxieVeto");
        } catch (e) {
        }
        return 0;
      }
      return null;
    } catch (e) {
      return null;
    }
  }
  /**
   * 【火攻】能不能稳稳打中：手里（除了这张火攻本身）得有和目标展示牌同花色的牌可以弃。
   * 目标会挑对自己最没用的那张展示，所以只有两种情况算稳：
   *   ① 除火攻外四种花色都在手 —— 目标展示什么都能跟上同花色；
   *   ② 目标手牌已经全被看透，且其中至少一张的花色我们手里有。
   * 火攻这张牌用掉之后就不在手上了，它自己的花色不能算覆盖（例如手里只剩这一张红桃）。
   */
  smartHuogongReady(player, card, target) {
    if (lib.smartAI === false || !player || typeof player.getCards !== "function") return false;
    const hand = player.getCards("h") || [];
    const suits = {};
    for (const c of hand) {
      if (!c || c === card) continue;
      // 修25：这张火攻本身用掉后就不在手上了，不能拿它自己的花色给自己兜底
      if (card && card.name === "huogong" && c.name === "huogong") continue;
      const suit = get.suit(c);
      if (suit && suit !== "none") suits[suit] = 1;
    }
    if (Object.keys(suits).length >= 4) return true;
    if (!game || !game.players) return false;
    const oldQuiet = _status.smartLogQuiet;
    _status.smartLogQuiet = true;
    try {
      const list = target ? [target] : game.players;
      for (const p of list) {
        if (!p || p === player) continue;
        if (typeof p.isAlive === "function" && !p.isAlive()) continue;
        if (typeof p.countCards !== "function" || !p.countCards("h")) continue;
        if (!target && get.attitude(player, p) >= 0) continue;
        const info = get.smartKnownInfo(p);
        if (!info.count || info.cover < 1) continue;
        if (info.cards.some((c) => suits[get.suit(c)])) return true;
      }
    } catch (e) {
    } finally {
      _status.smartLogQuiet = oldQuiet;
    }
    return false;
  }
  /** 敌方明牌里有没有【无懈可击】：有的话先打火攻去试无懈，别把无中送出去 */
  smartKnownWuxie(player) {
    if (lib.smartAI === false || !player || !game || !game.players) return false;
    const oldQuiet = _status.smartLogQuiet;
    _status.smartLogQuiet = true;
    try {
      for (const p of game.players) {
        if (!p || p === player) continue;
        if (typeof p.isAlive === "function" && !p.isAlive()) continue;
        if (get.attitude(player, p) >= 0) continue;
        if (get.smartKnownInfo(p).names.wuxie) return true;
      }
    } catch (e) {
    } finally {
      _status.smartLogQuiet = oldQuiet;
    }
    return false;
  }
  smartOrderBonus(card, player) {
    if (lib.smartAI === false) return 0;
    if (typeof card !== "object" || !player || !player.getCards) return 0;
    // 修203：同上，技能 AI 用虚拟牌查基准 order 时不叠加本回合手牌的阶段加减分。
    if (get.itemtype(card) !== "card") return 0;
    const hand = player.getCards("h");
    if (!hand || !hand.length) return 0;
    const aggressive = ["sha", "juedou", "huogong", "guohe", "shunshou", "jiedao", "nanman", "wanjian", "luanwu", "bingliang", "lebu", "qizha"];
    const isAoeName = card.name === "nanman" || card.name === "wanjian" || card.name === "luanwu";
    if (aggressive.indexOf(card.name) >= 0 && !isAoeName && get.smartFoeLevel) {
      const needRange = card.name === "sha";
      const lv = get.smartFoeLevel(player, needRange, card);
      if (!needRange && (card.name === "lebu" || card.name === "bingliang") && get.smartFoeLevel(player, true) === 0) {
        get.smartBump("delayFree");
      }
      if (lv === 0) {
        // 修33：这个惩罚只该用在"自己主动出牌"的决策上。
        // 响应杀（决斗/南蛮）时不出就是白掉血甚至直接死，不能再按"没有敌人可打"压成负分。
        let own = false;
        try {
          own = !!(_status.event && _status.event.player === player);
        } catch (e) {
          own = false;
        }
        if (own) return needRange ? -6 : -1.5;
      }
      if (lv === 1) return -1.5;
    }
    const names = new Set(hand.map((c) => c.name));
    const elementalSha = hand.some((c) => c.name === "sha" && (c.nature === "fire" || c.nature === "thunder"));
    if (card.name === "tao") {
      try {
        if (player.isDamaged && player.isDamaged()) {
          // 修41：1 血留着桃不吃、弃牌阶段又因手牌上限把它扔掉＝白掉 1 血 + 1 张手牌上限。
          // 原来 return 6 在排序里常被火杀/酒压过去，这里直接拉到最高优先级。
          if (player.hp <= 1) {
            get.smartBump("taoEat");
            return 40;
          }
          const overNow = player.countCards("h") - Math.max(1, player.hp);
          if (overNow >= 1) {
            get.smartBump("taoEat");
            return 20;
          }
        }
      } catch (e) {
      }
    }
    switch (card.name) {
      case "wugu":
      case "taoyuan": {
        const gscore = get.smartGroupCardScore(card, player);
        if (gscore > 0 && get.smartLethalFoe && get.smartLethalFoe(player)) {
          get.smartBump("groupHold");
          return gscore - 30;
        }
        // 修37：五谷/桃园是“给全场发牌/回血”。手里还有攻击牌、本回合又一张杀没出时，
        // 必须先打再发 —— 否则等于先把【闪】塞到对手手里，再拿杀去打他
        //（魏延酒杀姜维，姜维用的正是五谷里刚拿走的那张闪）。
        try {
          const atkNames = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong"];
          const hasAtk = player.countCards("h", (c2) => atkNames.indexOf(get.name(c2, player)) >= 0) > 0;
          const shaUsed = get.smartPhaseShaUsed ? get.smartPhaseShaUsed(player) : 0;
          if (hasAtk && !shaUsed) {
            get.smartBump("groupDelay");
            return Math.min(gscore, 0.6);
          }
        } catch (e) {
        }
        return gscore;
      }
      case "nanman":
      case "wanjian":
      case "luanwu": {
        const aoeSelfMain = player.identity === "zhu" || player.identity === "zhong" || player.identity === "mingzhong";
        const aoeSelfFan = player.identity === "fan";
        if (aoeSelfMain && game && game.zhu && game.zhu.isAlive && game.zhu.isAlive()) {
          const fanAlive = get.smartFansLeft(player);
          const net = get.smartAoeNet ? get.smartAoeNet(card, player) : null;
          if (net && net.ok) {
            get.smartBump("aoeNet");
            return 3.5;
          }
          let zhuSafe = false;
          try {
            zhuSafe = get.smartImmuneCard(card, player, game.zhu);
          } catch (e) {
            zhuSafe = false;
          }
          if (zhuSafe && net && net.eHits >= 1) {
            get.smartBump("aoeZhuSafe");
            return 3;
          }
          get.smartBump("aoeNetNo");
          try {
            const dbg = _status.smartDebug || (_status.smartDebug = { events: [] });
            const list = dbg.aoe || (dbg.aoe = []);
            if (list.length < 30) {
              list.push({
                round: game.roundNumber,
                who: player.name,
                card: card.name,
                eHits: net && net.eHits,
                eHitsRaw: net && net.eHitsRaw,
                eTargets: net && net.eTargets,
                aHits: net && net.aHits,
                net: net && net.net,
                enemy: net && net.enemy,
                ally: net && net.ally
              });
            }
          } catch (e) {
          }
          return -40;
        }
        if (aoeSelfFan) {
          // 修97：不能再拿"还没暴露的反位名额"当队友数——名额打满后 fanAlly 恒 0，
          // AOE 就被当成"没有队友可伤"直接放行：黄忠(反) 第1轮一张万箭齐发同时扫到
          // 荀彧/李典/庞德三个反贼队友（r22:26）。改成数"本视角已认领的排行队友"。
          let fanAlly = 0;
          try {
            for (const p of (game && game.players) || []) {
              if (!p || p === player) continue;
              if (typeof p.isAlive === "function" && !p.isAlive()) continue;
              if (get.smartIsRankMate(player, p, false)) fanAlly++;
            }
          } catch (e) {
            fanAlly = 0;
          }
          if (!fanAlly) {
            try { fanAlly = Math.max(0, get.smartFansLeft(player) - 1); } catch (e) { fanAlly = 0; }
          }
          const netF = get.smartAoeNet ? get.smartAoeNet(card, player) : null;
          if (netF && netF.ok) {
            get.smartBump("aoeNet");
            return 3.5;
          }
          if (fanAlly > 0) {
            get.smartBump("aoeNetNo");
            return -6 * fanAlly;
          }
          return 0;
        }
        if (player.identity === "nei") {
          let thirdAlive = 0;
          for (const p of game && game.players || []) {
            if (!p || p === player || p === game.zhu) continue;
            if (typeof p.isAlive === "function" && !p.isAlive()) continue;
            thirdAlive++;
          }
          const zhuHp = typeof game.zhu.hp === "number" ? game.zhu.hp : 99;
          let zhuImmune = false;
          try {
            zhuImmune = get.smartImmuneCard(card, player, game.zhu);
          } catch (e) {
            zhuImmune = false;
          }
          if (zhuImmune) return 1;
          if (thirdAlive > 0) {
            if (zhuHp <= 2) return -30;
            if (zhuHp <= 3) return -20;
            return -12;
          }
          return 0;
        }
        return 0;
      }
      case "lebu":
      case "bingliang": {
        if (get.smartDelayTarget && get.smartDelayTarget(player, card)) {
          if (get.smartDelayLethalTarget && get.smartDelayLethalTarget(player, card)) {
            get.smartBump("delayHold");
            return -0.5;
          }
          get.smartBump("delayUse");
          return 3;
        }
        return 0;
      }
      case "sha":
        if (names.has("jiu")) return 1.2;
        if (names.has("tiesuo")) return 1;
        if (typeof player.getEquip === "function" && player.getEquip("zhuge")) return 2;
        return 0;
      case "guohe":
      case "shunshou":
      case "jiedao":
        return names.has("sha") ? 1 : 0;
      case "tao":
        if (player.hp <= 1) return 3;
        if (player.hp < player.maxHp) return 1.5;
        return -2;
      case "wuzhong":
        return player.countCards("h") <= 1 ? 1 : 0;
      case "huogong": {
        if (names.has("wuzhong") && !get.smartHuogongReady(player, card) && !get.smartKnownWuxie(player)) {
          get.smartBump("huogongWuzhong");
          return -3;
        }
        return 0;
      }
      case "jiu": {
        if (_status.event && _status.event.dying) return 0;
        const hp = typeof player.hp === "number" ? player.hp : 0;
        const hasTao = names.has("tao");
        if (names.has("juedou") || names.has("huogong")) {
          get.smartBump("jiuHold");
          return -3.2;
        }
        if (!names.has("sha")) {
          get.smartBump("jiuHold");
          return -3;
        }
        let usable = 1;
        try {
          usable = player.getCardUsable("sha");
        } catch (e) {
          usable = 1;
        }
        if (usable < 1) return -3;
        if (get.smartFoeLevel && get.smartFoeLevel(player, true) < 2) return -1.5;
        if (hp <= 1) {
          get.smartBump("jiuHold");
          return -6;
        }
        if (hp <= 2 && !hasTao) {
          get.smartBump("jiuHold");
          return -5;
        }
        if (hp <= 2) return -2;
        return 0.8;
      }
      case "tiesuo":
        return elementalSha ? 1.5 : 0;
      default:
        return 0;
    }
  }
  /**
   * 弃牌/响应时对手牌的保留加成：不让 AI 把 combo 组件当废牌丢掉。
   */
  smartKeepBonus(card, player) {
    if (lib.smartAI === false) return 0;
    if (typeof card !== "object" || !player || !player.getCards) return 0;
    const hand = player.getCards("h");
    const names = new Set(hand.map((c) => c.name));
    const elementalSha = hand.some((c) => c.name === "sha" && (c.nature === "fire" || c.nature === "thunder"));
    const keepAdd = get.smartKeepFloor(card, player);
    if (keepAdd > 0) return keepAdd;
    if (card.name === "jiu" && names.has("sha")) return 3;
    if (card.name === "tiesuo" && elementalSha) return 2;
    if (card.name === "tao" && player.hp <= 1) return 2;
    if (card.name === "wuxie") return 1;
    return 0;
  }
  /**
   * 弃牌阶段的保值底线：get.useful 对没有 useful 字段的锦囊一律按 -1 算，
   * 乐不思蜀在弃牌阶段只有 1.3、第二张南蛮入侵只有 1，于是它们永远排在
   * 多出来的第二三张杀 / 闪前面被扔掉（2026-12-01 第 3 轮 张昭张纮 弃乐不思蜀、
   * 第 11 轮 庞统 弃南蛮入侵，就是这么来的）。这里给一张"底线表"：
   * 只在原始有用度低于底线时补差，本来就很高的牌不动，避免整体抬高估值。
   */
  smartKeepFloor(card, player) {
    if (lib.smartAI === false || !player || !card || typeof card !== "object") return 0;
    const FLOORS = {
      lebu: 4,
      bingliang: 3.2,
      nanman: 3,
      wanjian: 3,
      juedou: 2.6,
      huogong: 1.8,
      guohe: 2.6,
      shunshou: 2.6,
      wuzhong: 4,
      tiesuo: 2
    };
    if (!Object.prototype.hasOwnProperty.call(FLOORS, card.name)) return 0;
    const floor = FLOORS[card.name];
    let raw = -1;
    try {
      const ai = get.info(card).ai;
      const u = ai && (ai.useful !== void 0 ? ai.useful : ai.basic && ai.basic.useful);
      let i = 0;
      try {
        i = Math.max(0, player.getCards("h", card.name).indexOf(card));
      } catch (e) {
        i = 0;
      }
      if (typeof u === "number") raw = u;
      else if (typeof u === "function") raw = u(card, i);
      else if (Array.isArray(u)) raw = u[Math.min(i, u.length - 1)];
      if (typeof raw !== "number") raw = -1;
    } catch (e) {
      raw = -1;
    }
    return raw < floor ? floor - raw : 0;
  }
  /**
   * AOE 净收益粗算：南蛮 / 万箭 / 乱武 会同时打到场上每个人，没法像【杀】那样挑目标。
   * 逐目标调 get.effect（viewer 用自己，正数＝对我有利）求和，同时把队友和主公的受损
   * 单独记出来；只有"队友 / 主公基本不掉血、敌人真掉血、净收益够正"才认为这一发放得值。
   * 用 _status._smartAoeCalc 挡住 get.effect → get.order → 这里的递归。
   */
  smartAoeNet(card, player) {
    const res = { ok: false, net: 0, enemy: 0, ally: 0, zhu: 0, eHits: 0, eHitsRaw: 0, eTargets: 0, aHits: 0 };
    if (lib.smartAI === false || !game || !card || !player) return res;
    if (typeof _status === "undefined" || !game.players) return res;
    if (_status._smartAoeCalc) return res;
    const zhu = game.zhu;
    const needKey = card.name === "wanjian" ? "shan" : "sha";
    _status._smartAoeCalc = true;
    try {
      let eW = 0;
      let aW = 0;
      let allyDanger = false;
      let allyDeath = 0;
      let enemyWuxie = 0;
      for (const p of game.players) {
        if (!p || p === player) continue;
        if (typeof p.isAlive === "function" && !p.isAlive()) continue;
        let att = 0;
        try {
          att = get.attitude(player, p) || 0;
        } catch (e) {
          att = 0;
        }
        let risk = 1;
        let pWuxie = 0;
        try {
          // 修131：未知手牌给 0.30 保底，只有"真的看见他手里有这张牌"才当 0.05（原写法把未知手牌当必留，敌命中恒 0）
          let kKnown131 = 0;
          try {
            const ki131 = get.smartKnownInfo(p, player);
            kKnown131 = (ki131 && ki131.names && ki131.names[needKey]) || 0;
          } catch (e) {
            kKnown131 = 0;
          }
          const odds131 = get.smartCardOdds(p, needKey, player);
          risk = kKnown131 > 0 ? 0.05 : Math.max(0.30, 1 - Math.min(0.85, odds131));
          pWuxie = get.smartCardOdds(p, "wuxie", player);
          if (att < 0) enemyWuxie = Math.max(enemyWuxie, pWuxie);
        } catch (e) {
          risk = 1;
        }
        let eff = 0;
        try {
          eff = get.effect(p, card, player, player) || 0;
        } catch (e) {
          eff = 0;
        }
        res.net += eff;
        // 修97：att≈0 是"还没看清"，不是自己人。过去一律走 ally 分支，把满场路人算成己方掉血，
        // 南蛮/万箭的净收益就永远是 −60/−80，主忠一张 AOE 都不敢放（关羽两轮南蛮被拦）。
        if (att < -0.4) {
          res.eTargets++;
          res.eHits += risk;
          eW += risk * (p.hp <= 2 ? 1.6 : p.hp <= 3 ? 1.2 : 1);
          if (eff > 0) res.enemy += eff;
        } else if (att > 0.4) {
          res.aHits += risk;
          aW += risk * (p.hp <= 2 ? 1.6 : 1);
          if (eff < 0) {
            if (p === zhu) res.zhu -= eff;
            else res.ally -= eff;
          }
          if (risk >= 0.8 && p === zhu && p.hp <= 1) allyDanger = true;
          if (risk >= 0.8 && p.hp <= 1) allyDeath++;
        } else {
          // 修131：身份未明不等于自己人。原来只记 nHits，敌命中不算，主忠对着四个"还没看清"的反贼
          // 放 AOE 时敌命中恒 0、净收益永远为负。现在按 0.7 权重计入敌命中与敌方收益。
          res.eTargets++;
          res.nHits = (res.nHits || 0) + risk;
          res.eHits += risk * 0.7;
          if (eff > 0) res.enemy += eff * 0.7;
          else if (eff < 0) res.ally -= eff * 0.5;
        }
      }
      const wuxieFactor = 1 - enemyWuxie * 0.5;
      // 修203：命中人数门槛按无懈前的原始期望命中判断；结算净收益仍乘无懈因子。
      res.eHitsRaw = res.eHits;
      res.eHits *= wuxieFactor;
      res.enemy *= wuxieFactor;
      const deathCost = allyDeath * 12;
      res.allyDeath = allyDeath;
      // 修203：残局只剩 1 个敌人时，eHits 上限就是 1（乘无懈因子后还可能低于 1），固定 >=1.5 永远过不了；
      // 门槛改为按非友方存活目标数封顶：1 个敌人要求原始命中>=1，2 个及以上仍保持 1.5。
      const needHits = Math.min(1.5, Math.max(1, res.eTargets));
      res.ok = !allyDanger && res.eHitsRaw >= needHits && res.enemy >= res.ally + deathCost + 4 && res.enemy >= 6;
    } finally {
      _status._smartAoeCalc = false;
    }
    return res;
  }
  /**
   * 延时锦囊能不能贴出去：存在一个"态度为敌、判定区还空着"的存活角色。
   * 贴给自己人没意义（等于替对面拖自己人一回合），所以只看敌意。
   */
  smartDelayTarget(player, card) {
    if (!game || !game.players || !player || !card) return false;
    for (const p of game.players) {
      if (!p || p === player) continue;
      if (typeof p.isAlive === "function" && !p.isAlive()) continue;
      let att = 0;
      try {
        att = get.attitude(player, p) || 0;
      } catch (e) {
        att = 0;
      }
      if (att >= 0) continue;
      let ok = false;
      try {
        ok = typeof lib.filter.judge === "function" ? lib.filter.judge(card, player, p) : false;
      } catch (e) {
        ok = false;
      }
      if (ok) return true;
    }
    return false;
  }
  /**
   * 单点伤害估算：手里这几张牌这回合能给 target 造成多少伤害。
   * 只算手里能立刻打出去的单点牌，不含装备技能和需要多张配合的 combo：
   *   杀（+酒 +1，古锭刀打空手牌 +1，青釭剑不影响伤害）、火攻（花色齐全必中 +1）。
   * 用来判断"这个敌人这回合是不是就要死了"。
   */
  smartKillDamage(player, target, hand) {
    if (!player || !target) return 0;
    if (!hand) {
      try {
        hand = player.getCards && player.getCards("h") || [];
      } catch (e) {
        hand = [];
      }
    }
    if (!hand.length) return 0;
    let dmg = 0;
    const names = hand.map((c) => c && c.name || "");
    const sha = hand.find((c) => c && c.name === "sha");
    if (sha) {
      let usable = false;
      try {
        usable = player.canUse(sha, target, false);
      } catch (e) {
        usable = false;
      }
      let left = 1;
      try {
        left = typeof player.getCardUsable === "function" ? player.getCardUsable("sha") : 1;
      } catch (e) {
        left = 1;
      }
      if (usable && left > 0) {
        dmg += 1;
        const hp = typeof player.hp === "number" ? player.hp : 99;
        if (names.indexOf("jiu") >= 0 && hp > 1) dmg += 1;
        let th = 0;
        try {
          th = typeof target.countCards === "function" ? target.countCards("h") : 0;
        } catch (e) {
          th = 0;
        }
        if (!th && typeof player.getEquip === "function" && player.getEquip("guding")) dmg += 1;
      }
    }
    const huo = hand.find((c) => c && c.name === "huogong");
    if (huo && typeof get.smartHuogongReady === "function" && get.smartHuogongReady(player, huo, target)) dmg += 1;
    return dmg;
  }
  /** 每个玩家每套手牌只算一遍伤害，按"手牌名列表"做缓存，手牌一变就重算 */
  smartKillDamageMap(player) {
    if (!player || !game) return null;
    let hand = [];
    try {
      hand = player.getCards && player.getCards("h") || [];
    } catch (e) {
      hand = [];
    }
    const handPart = hand.map((c) => [c && c.name || "", c && c.suit || "", c && c.nature || ""].join(":")).join(",");
    const equipPart = typeof player.getEquips === "function" ? (player.getEquips() || []).map((c) => c && c.name || "").join(",") : "";
    const playersPart = game.players.map((p) => {
      const equips = typeof p.getEquips === "function" ? (p.getEquips() || []).map((c) => c && c.name || "").join(",") : "";
      const judges = typeof p.getCards === "function" ? (p.getCards("j") || []).map((c) => c && c.name || "").join(",") : "";
      return [p.name || "", p.hp, typeof p.countCards === "function" ? p.countCards("h") : 0, equips, judges].join(":");
    }).join("|");
    const key = [player.name || "", handPart, equipPart, playersPart].join("#");
    if (_status._smartKillCache && _status._smartKillCache.key === key) return _status._smartKillCache.map;
    if (_status._smartKillCalc) return {};
    _status._smartKillCalc = true;
    const map = {};
    const oldQuiet = _status.smartLogQuiet;
    _status.smartLogQuiet = true;
    try {
      for (const p of game.players) {
        if (!p || p === player) continue;
        if (typeof p.isAlive === "function" && !p.isAlive()) continue;
        map[p.name] = get.smartKillDamage(player, p, hand);
      }
    } catch (e) {
    } finally {
      _status.smartLogQuiet = oldQuiet;
      _status._smartKillCalc = false;
    }
    _status._smartKillCache = { key, map };
    return map;
  }
  /**
   * 这张延时锦囊准备贴的那个敌人，这回合能不能直接打死。
   * 只认"能贴且能打死"的同一个目标：乐贴在 A、杀砍的是 B，那不算浪费，不用让位。
   */
  smartDelayLethalTarget(player, card) {
    if (lib.smartAI === false || !game || !game.players || !player || !card) return false;
    if (_status._smartKillCalc) return false;
    const map = get.smartKillDamageMap(player);
    if (!map) return false;
    const oldQuiet = _status.smartLogQuiet;
    _status.smartLogQuiet = true;
    try {
      for (const p of game.players) {
        if (!p || p === player) continue;
        if (typeof p.isAlive === "function" && !p.isAlive()) continue;
        if (get.attitude(player, p) >= 0) continue;
        if (typeof p.hp !== "number" || p.hp <= 0) continue;
        if (!(map[p.name] >= p.hp)) continue;
        let ok = false;
        try {
          ok = typeof lib.filter.judge === "function" ? lib.filter.judge(card, player, p) : false;
        } catch (e) {
          ok = false;
        }
        if (ok) return true;
      }
    } catch (e) {
    } finally {
      _status.smartLogQuiet = oldQuiet;
    }
    return false;
  }
  /** 场上有没有"这回合就能打死"的敌人（给五谷/桃园这类全场牌让位用） */
  smartLethalFoe(player) {
    if (lib.smartAI === false || !game || !game.players || !player) return false;
    if (_status._smartKillCalc) return false;
    const map = get.smartKillDamageMap(player);
    if (!map) return false;
    const oldQuiet = _status.smartLogQuiet;
    _status.smartLogQuiet = true;
    try {
      for (const p of game.players) {
        if (!p || p === player) continue;
        if (typeof p.isAlive === "function" && !p.isAlive()) continue;
        if (get.attitude(player, p) >= 0) continue;
        if (typeof p.hp !== "number" || p.hp <= 0) continue;
        if (map[p.name] >= p.hp) return true;
      }
    } catch (e) {
    } finally {
      _status.smartLogQuiet = oldQuiet;
    }
    return false;
  }
  /**
   * 弃牌自检（不分身份）：只看"丢掉的是不是强牌"。
   * 记一条的条件是——被弃掉的牌属于强牌清单，而且这一回合从来没出过同名牌：
   * 说明这张牌整整一个出牌阶段都烂在手里，最后只能当废牌扔。
   * 出现就说明估值还偏低（order 太低、被别的守卫压住），或者根本没有合法目标。
   */
  smartNoteWasteDiscard(player, cards) {
    if (lib.smartAI === false || !player || !cards || !cards.length) return;
    if (typeof _status === "undefined" || !game) return;
    const WATCH = ["lebu", "bingliang", "nanman", "wanjian", "wuzhong", "tao", "wuxie", "juedou", "huogong", "shunshou", "guohe", "tiesuo"];
    const names = cards.map((c) => c && c.name || "").filter(Boolean);
    const hitNames = names.filter((n) => WATCH.indexOf(n) >= 0);
    if (!hitNames.length) return;
    let used = {};
    try {
      const stat = typeof player.getStat === "function" ? player.getStat() : null;
      used = stat && stat.card || {};
    } catch (e) {
      used = {};
    }
    const never = hitNames.filter((n) => !(used[n] > 0));
    if (!never.length) return;
    const whyParts = [];
    let bad = 0;
    const overflow = (cards || []).length >= 3;
    let skippedUse = false;
    try {
      skippedUse = !!(player.skipList && player.skipList.has && player.skipList.has("phaseUse"));
    } catch (e) {
      skippedUse = false;
    }
    if (!skippedUse) {
      try {
        const nms = [String(player.name || ""), String(get.translation(player) || "")].filter((x, i, a) => x && a.indexOf(x) === i);
        const logs = (game.log || []).map((x) => String(x).replace(/<[^>]*>/g, "").replace(/^\s*\[[^\]]*\]\s*/, ""));
        for (let i = logs.length - 1; i >= Math.max(0, logs.length - 60); i--) {
          const t = logs[i];
          const who = nms.find((x) => t.indexOf(x) === 0) || "";
          if (!who) continue;
          if (t.indexOf(who + "进入了弃牌阶段") >= 0) continue;
          if (t.indexOf(who + "进入了摸牌阶段") >= 0) continue;
          if (t.indexOf(who + "进入了出牌阶段") >= 0) {
            skippedUse = false;
            break;
          }
          if (t.indexOf(who + "进入了判定阶段") >= 0 || t.indexOf(who + "的回合开始") >= 0) {
            skippedUse = true;
            break;
          }
        }
      } catch (e) {
      }
    }
    const damagedNow = !!(player.isDamaged && player.isDamaged());
    for (const n of never) {
      if (n === "tao") {
        let toss55 = null;
        try {
          toss55 = player.storage && player.storage.smartTaoToss;
        } catch (e) {
          toss55 = null;
        }
        if (toss55 && toss55.hp < toss55.maxHp) {
          bad++;
          whyParts.push("桃：当时残血（" + toss55.hp + "/" + toss55.maxHp + "）没吃直接弃掉（应先吃桃）");
        } else {
          whyParts.push("桃：弃牌时并未残血，弃掉正常");
        }
        continue;
      }
      if (skippedUse) {
        whyParts.push((get.translation(n) || n) + "：出牌阶段被跳过（乐不思蜀等），不算错");
        continue;
      }
      if (overflow) {
        whyParts.push((get.translation(n) || n) + "：一次弃 " + (cards || []).length + " 张，手牌上限溢出，不算错");
        continue;
      }
      let usable = false;
      try {
        const one = (cards || []).find((c) => c && c.name === n);
        usable = !!(player.hasUseTarget && player.hasUseTarget(one));
      } catch (e) {
        usable = false;
      }
      let legal = false;
      let reason = "";
      try {
        if (n === "wuxie") {
          reason = "无懈是响应牌，留着不算错";
        } else if (n === "huogong") {
          reason = "火攻要猜花色，成功率低，弃掉不算错";
        } else if (n === "tiesuo") {
          reason = "铁索价值低，没有连环需求";
        } else if (n === "nanman" || n === "wanjian" || n === "luanwu") {
          let foeN = 0;
          let allyN = 0;
          for (const p of game.players || []) {
            if (!p || p === player || !(p.isAlive && p.isAlive())) continue;
            const a = get.attitude(player, p);
            if (a < 0) foeN++;
            else if (a > 0) allyN++;
          }
          legal = usable && allyN === 0 && foeN >= 2;
          reason = legal ? "全场只剩敌人却没放" : "场上有队友，AOE 会误伤，弃掉正常";
        } else if (n === "lebu" || n === "bingliang") {
          legal = false;
          if (usable) {
            let diag = "";
            const oldQ = _status.smartLogQuiet;
            _status.smartLogQuiet = true;
            try {
              const one = (cards || []).find((c) => c && c.name === n) || { name: n };
              let ord = "?";
              try {
                ord = get.order(one, player).toFixed(2);
              } catch (e) {
              }
              const dT = get.smartDelayTarget ? get.smartDelayTarget(player, one) : null;
              const dL = get.smartDelayLethalTarget ? get.smartDelayLethalTarget(player, one) : null;
              const lv = get.smartFoeLevel ? get.smartFoeLevel(player, false) : "?";
              const tgt = [];
              for (const p of game.players || []) {
                if (!p || p === player || !(p.isAlive && p.isAlive())) continue;
                let a = 0;
                try {
                  a = get.attitude(player, p) || 0;
                } catch (e) {
                }
                if (a >= 0) continue;
                let jd = false;
                try {
                  jd = !!lib.filter.judge(one, player, p);
                } catch (e) {
                }
                tgt.push((get.translation(p) || p.name) + "态度" + a.toFixed(1) + (jd ? "可贴" : "判定区不可贴"));
              }
              diag = "｜估值" + ord + " 敌档" + lv + " 可贴目标" + (dT ? "有" : "无") + " 致命让位" + (dL ? "是" : "否") + (tgt.length ? " " + tgt.join("、") : " 无敌意目标");
            } catch (e) {
              diag = "";
            } finally {
              _status.smartLogQuiet = oldQ;
            }
            reason = "延时锦囊可贴却留到弃牌" + diag;
          } else reason = "场上没有可贴的目标，弃掉正常";
        } else if (n === "shunshou" || n === "guohe") {
          let foeOK = false;
          try {
            for (const p of game.players || []) {
              if (!p || p === player || !(p.isAlive && p.isAlive())) continue;
              if (get.attitude(player, p) >= 0) continue;
              if (!(p.countCards && p.countCards("he"))) continue;
              if (n === "shunshou" && typeof get.distance === "function" && get.distance(player, p, "absolute") > 1) continue;
              foeOK = true;
              break;
            }
          } catch (e) {
            foeOK = usable;
          }
          legal = usable && foeOK;
          reason = legal ? "射程内有敌人的牌可拿却没拿" : "范围内没有敌人（只有队友，守卫会拦），弃掉正常";
        } else {
          legal = usable;
          reason = legal ? "现在能用却没出" : "现在没有合法目标，弃掉正常";
        }
      } catch (e) {
      }
      if (legal) bad++;
      whyParts.push((get.translation(n) || n) + "：" + (reason || "这回合没出过") + (legal ? "（可疑）" : ""));
    }
    const d = _status.smartDebug || (_status.smartDebug = { items: [], events: [] });
    if (!d.wasteDisc) d.wasteDisc = [];
    if (d.wasteDisc.length >= 60) return;
    d.wasteDisc.push({
      round: game.roundNumber || 0,
      who: get.translation(player) || player.name,
      id: player.identity || "-",
      cards: hitNames.map((n) => get.translation(n) || n).join("、"),
      why: whyParts.join("；"),
      badv: bad
    });
  }
  /**
   * 【反悔】一局里回退一步：在你的出牌阶段刚打完一张牌（或发动一次技能）之后，
   * 把这张牌和它带来的全部结算撤回——牌回手里，体力 / 手牌 / 装备 / 判定区 / 牌堆 / 弃牌堆
   * 都回到出牌之前，用过的杀 / 酒 / 桃计数也一并清掉，可以重新出。
   * 做法是"动作前拍一张状态快照"：牌的位置按 DOM 顺序整段记录（牌堆、弃牌堆也在里面），
   * 玩家侧记体力、连环 / 翻面、技能、storage（标记）和统计 / 历史，牌自身记花色点数等可变字段。
   * 有意保留的限制（避免把对局搞乱）：
   *   ① 只回退一步，且只能在自己的出牌阶段、结算空闲时点；
   *   ② 这张牌如果打死了人就不给反悔（复活会破坏座位链和胜负判定）；
   *   ③ 只认"使用牌 / 发动技能"那一刻，随之而来的响应（打出闪 / 杀 / 无懈）不算新动作，不会覆盖快照。
   * 1.1.38 重做：点按钮时如果还在结算，不再直接弹"结算没走完"，而是等结算完自动撤回；
   * 撤回后自检（手牌数 / 牌堆 / 重复牌 / 体力）并把结果记进日志【反悔自检】。
   */
  smartUndoClone(value, seen) {
    if (value === null || typeof value !== "object") return value;
    if (!seen) seen = /* @__PURE__ */ new WeakMap();
    if (seen.has(value)) return seen.get(value);
    if (Array.isArray(value)) {
      const arr = [];
      seen.set(value, arr);
      for (const item of value) arr.push(get.smartUndoClone(item, seen));
      return arr;
    }
    const tag = Object.prototype.toString.call(value);
    if (tag !== "[object Object]") return value;
    const out = {};
    seen.set(value, out);
    for (const key in value) {
      if (!Object.prototype.hasOwnProperty.call(value, key)) continue;
      out[key] = get.smartUndoClone(value[key], seen);
    }
    return out;
  }
  /** 牌上会被技能改动、需要跟着回滚的可变字段 */
  smartUndoCardProps = ["name", "suit", "number", "nature", "type", "subtype", "storage", "vars", "fixed", "discarded", "willThrow", "multi", "judge", "cardid", "modepos"];
  /** 现在事件链里有没有正在进行的结算（返回结算名，没有返回空串） */
  smartUndoBusy() {
    try {
      let evt = _status && _status.event, depth = 0;
      while (evt && depth < 16) {
        const name = evt.name;
        if (["useCard", "useSkill", "chooseToRespond", "chooseResponse", "judge", "dying", "respond"].indexOf(name) >= 0) return name;
        evt = evt.parent;
        depth++;
      }
    } catch (e) {
    }
    return "";
  }
  /** 现在这一刻该不该拍快照：自己回合、出牌阶段、且不在任何结算 / 响应里 */
  smartUndoAllowed(player) {
    if (lib.smartUndo === false) return false;
    if (typeof game === "undefined" || !game || !player || player !== game.me) return false;
    if (typeof _status === "undefined" || !_status || _status.currentPhase !== player) return false;
    if (typeof player.isDead === "function" && player.isDead()) return false;
    if (_status.video) return false;
    let evt = _status.event, depth = 0;
    while (evt && depth < 14) {
      const name = evt.name;
      if (["useCard", "useSkill", "chooseToRespond", "chooseResponse", "dying", "judge", "respond"].indexOf(name) >= 0) return false;
      if (name === "phaseUse" && evt.player === player) return true;
      evt = evt.parent;
      depth++;
    }
    return false;
  }
  /** 把所有牌区（含牌堆 / 弃牌堆）的卡片容器和节点整段记下来 */
  smartUndoZones(all) {
    const zones = [];
    const pushZone = (container, label) => {
      if (!container || !container.childNodes) return;
      const cards = [];
      for (const node of container.childNodes) {
        if (node && node.classList && node.classList.contains("card")) cards.push(node);
      }
      const nodes = [];
      for (const node of container.childNodes) {
        if (node && node.nodeType === 1) nodes.push(node);
      }
      zones.push({ container, cards, nodes, label: String(label || "区") });
    };
    const who = (p) => (typeof get.translation === "function" ? get.translation(p) || p.name : p.name) || "?";
    for (const p of all) {
      if (!p || !p.node) continue;
      pushZone(p.node.handcards1, who(p) + " 手牌");
      pushZone(p.node.handcards2, who(p) + " 手牌2");
      pushZone(p.node.equips, who(p) + " 装备");
      pushZone(p.node.judges, who(p) + " 判定");
      pushZone(p.node.expand, who(p) + " 额外区");
    }
    if (typeof ui !== "undefined" && ui) {
      pushZone(ui.cardPile, "牌堆");
      pushZone(ui.discardPile, "弃牌堆");
    }
    return zones;
  }
  smartUndoSnapshot() {
    const all = (game.players || []).concat(game.dead || []);
    const zones = get.smartUndoZones(all);
    const cards = [];
    for (const z of zones) {
      for (const node of z.cards) {
        const props = {};
        for (const k of get.smartUndoCardProps) {
          try {
            if (node[k] !== void 0) props[k] = get.smartUndoClone(node[k]);
          } catch (e) {
          }
        }
        cards.push({ node, props });
      }
    }
    const pstate = [];
    for (const p of all) {
      if (!p) continue;
      const hist = (p.actionHistory || []).map((entry) => {
        const rec = {};
        for (const k in entry) {
          if (Array.isArray(entry[k])) rec[k] = entry[k].length;
        }
        return rec;
      });
      pstate.push({
        p,
        hp: p.hp,
        maxHp: p.maxHp,
        hujia: p.hujia,
        // 必须记「class 上真实有没有 linked / linked2」，不能用 isLinked()。
        // isLinked() 在 linked2 模式下返回的是 linked2 的存在，用它 toggle("linked") 会给
        // 只有 linked2 的玩家凭空补上 linked——新布局下带 linked 的玩家头像会转 -90 度，
        // 撤回后就能看到「有的人像向左转了 90 度」。
        linked: p.classList ? p.classList.contains("linked") : false,
        linked2: p.classList ? p.classList.contains("linked2") : false,
        nodeTr: p.style ? String(p.style.transform || "") : "",
        avTr: p.node && p.node.avatar && p.node.avatar.style ? String(p.node.avatar.style.transform || "") : "",
        av2Tr: p.node && p.node.avatar2 && p.node.avatar2.style ? String(p.node.avatar2.style.transform || "") : "",
        turnedover: typeof p.isTurnedOver === "function" ? p.isTurnedOver() : false,
        skills: (p.skills || []).slice(),
        tempSkills: Object.assign({}, p.tempSkills || {}),
        disabledSkills: Object.assign({}, p.disabledSkills || {}),
        forbiddenSkills: Object.assign({}, p.forbiddenSkills || {}),
        hiddenSkills: (p.hiddenSkills || []).slice(),
        awakenedSkills: (p.awakenedSkills || []).slice(),
        additionalSkills: Object.assign({}, p.additionalSkills || {}),
        stat: get.smartUndoClone(p.stat),
        storage: get.smartUndoClone(p.storage),
        history: hist
      });
    }
    const history = _status.globalHistory;
    const cur = history && history.length ? history[history.length - 1] : null;
    const curLens = {};
    if (cur) {
      for (const k in cur) if (Array.isArray(cur[k])) curLens[k] = cur[k].length;
    }
    const dbg = _status.smartDebug || {};
    const dbgLens = {};
    for (const k in dbg) if (Array.isArray(dbg[k])) dbgLens[k] = dbg[k].length;
    return {
      player: game.me,
      phaseNumber: game.me.phaseNumber,
      players: (game.players || []).slice(),
      zones,
      cards,
      pstate,
      histLen: history ? history.length : 0,
      curLens,
      dbgLens,
      discarded: _status.discarded ? Array.from(_status.discarded) : null,
      pileTop: _status.pileTop || null,
      guards: Object.assign({}, game._smartGuardCount || {}),
      round: game.roundNumber,
      time: Date.now()
    };
  }
  /** 出牌 / 发动技能前调用：条件不满足就什么都不做，满足就把旧快照换成新的一张 */
  smartUndoBefore(player, what) {
    try {
      if (!get.smartUndoAllowed(player)) return;
      _status.smartUndo = { snap: get.smartUndoSnapshot(), what: String(what || "出牌"), time: Date.now() };
    } catch (e) {
      _status.smartUndo = null;
    }
  }
  smartUndoCardName(card) {
    try {
      if (!card) return "出牌";
      if (Array.isArray(card)) card = card[0];
      if (card && card.cards && card.cards.length) card = card.cards[0];
      const name = get.name(card);
      if (name && name !== "undefined") return get.translation(name);
      const t = get.translation(card);
      return t && t !== "undefined" ? t : "出牌";
    } catch (e) {
      return "出牌";
    }
  }
  /** 按钮用：现在点了有没有东西可撤 */
  smartUndoState() {
    const state = typeof _status !== "undefined" && _status ? _status.smartUndo : null;
    if (!state || !state.snap) return false;
    if (typeof game === "undefined" || !game || !game.me || game.me !== state.snap.player) return false;
    if (_status.currentPhase !== state.snap.player) return false;
    if (state.snap.player.phaseNumber !== state.snap.phaseNumber) return false;
    return true;
  }
  /** 给按钮 / 日志 / 自测看的一行摘要 */
  smartUndoInfo() {
    const state = typeof _status !== "undefined" && _status ? _status.smartUndo : null;
    if (!state || !state.snap) return { ok: false, what: "", age: 0, busy: "", dead: false };
    let dead = false;
    for (const p of state.snap.players) {
      if (p && typeof p.isDead === "function" && p.isDead()) dead = true;
    }
    return {
      ok: get.smartUndoState(),
      what: String(state.what || ""),
      age: Date.now() - (state.time || Date.now()),
      busy: get.smartUndoBusy(),
      dead
    };
  }
  /** 撤回后自检：每个牌区里的牌必须和快照完全一致（不多不少），且没有牌同时挂在两个区 */
  smartUndoVerify(snap) {
    const problems = [];
    let ghosts = 0;
    try {
      const seen = /* @__PURE__ */ new Set();
      for (const z of snap.zones || []) {
        if (!z.container || !z.container.childNodes) continue;
        const now = [];
        for (const n of [...z.container.childNodes]) {
          if (!(n && n.classList && n.classList.contains("card"))) continue;
          if (n.classList.contains("removing")) {
            ghosts++;
            continue;
          }
          now.push(n);
        }
        const want = new Set(z.cards || []);
        const got = new Set(now);
        const nm = (c) => {
          try {
            return get.translation(get.name(c)) || "";
          } catch (e) {
            return "";
          }
        };
        for (const c of want) if (!got.has(c)) problems.push(`${z.label || "区"}少了 1 张牌（${nm(c)}）`);
        for (const c of now) if (!want.has(c)) problems.push(`${z.label || "区"}多出 1 张牌（${nm(c)}）`);
        for (const c of now) {
          if (seen.has(c)) problems.push(`同一张牌同时出现在两个区（${z.label || "区"}）`);
          seen.add(c);
        }
      }
      for (const st of snap.pstate || []) {
        const p = st.p;
        if (!p) continue;
        if (typeof p.hp === "number" && typeof p.maxHp === "number" && p.hp > p.maxHp) problems.push(`${get.translation(p) || p.name} 体力 ${p.hp}/${p.maxHp} 越界`);
      }
    } catch (e) {
      problems.push("自检异常：" + e);
    }
    return { problems, ghosts };
  }
  smartUndoLog(entry) {
    try {
      const dbg = _status.smartDebug || (_status.smartDebug = { items: [], events: [] });
      if (!dbg.undoLog) dbg.undoLog = [];
      if (dbg.undoLog.length < 200) dbg.undoLog.push(entry);
    } catch (e) {
    }
  }
  smartUndoRestore() {
    if (!get.smartUndoState()) return { ok: false, retry: false, msg: "现在没有可以反悔的出牌。\n只能在自己的出牌阶段、刚打完一张牌之后用。" };
    const busy = get.smartUndoBusy();
    if (busy) return { ok: false, retry: true, msg: "这一步还在结算（" + busy + "），结算完就自动撤回，不用再点。" };
    const state = _status.smartUndo;
    const snap = state.snap;
    const me = snap.player;
    for (const p of snap.players) {
      if (!p) continue;
      if (typeof p.isDead === "function" && p.isDead()) {
        return { ok: false, retry: false, msg: "这张牌的结算里有人阵亡，反悔会把座位链和胜负判定搞乱，这一步就不撤了，建议重开本局。" };
      }
    }
    const beforeHand = me.countCards("h"), beforePile = ui.cardPile ? ui.cardPile.childNodes.length : 0;
    const keep = /* @__PURE__ */ new Set();
    for (const z of snap.zones) {
      for (const c of z.cards) keep.add(c);
    }
    for (const z of snap.zones) {
      if (!z.container || !z.container.childNodes) continue;
      for (const node of Array.from(z.container.childNodes)) {
        if (node && node.classList && node.classList.contains("card") && !keep.has(node)) node.remove();
      }
    }
    for (const z of snap.zones) {
      if (!z.container || !z.container.appendChild) continue;
      for (const c of z.cards) {
        try {
          if (typeof c.fix === "function") c.fix();
          else if (c.classList && c.classList.remove) c.classList.remove("removing");
        } catch (e) {
        }
        if (c.style && c.style.transform) c.style.transform = "";
        if (c.classList && c.classList.remove) c.classList.remove("selected", "target", "thrown", "used", "judge", "focus", "glow");
      }
      const order = z.nodes && z.nodes.length ? z.nodes : z.cards;
      for (const node of order) {
        if (!node || node.nodeType !== 1) continue;
        try {
          z.container.appendChild(node);
        } catch (e) {
        }
      }
    }
    for (const rec of snap.cards || []) {
      const node = rec.node;
      if (!node) continue;
      for (const k of get.smartUndoCardProps) {
        if (rec.props && Object.prototype.hasOwnProperty.call(rec.props, k)) node[k] = rec.props[k];
        else if (node[k] !== void 0 && k === "storage") node[k] = {};
      }
    }
    for (const st of snap.pstate) {
      const p = st.p;
      if (!p) continue;
      p.hp = st.hp;
      p.maxHp = st.maxHp;
      p.hujia = st.hujia;
      if (p.classList) {
        p.classList.toggle("linked", !!st.linked);
        p.classList.toggle("linked2", !!st.linked2);
        p.classList.toggle("turnedover", !!st.turnedover);
      }
      try {
        if (p.style) p.style.transform = st.nodeTr || "";
        if (p.node && p.node.avatar && p.node.avatar.style) p.node.avatar.style.transform = st.avTr || "";
        if (p.node && p.node.avatar2 && p.node.avatar2.style) p.node.avatar2.style.transform = st.av2Tr || "";
      } catch (e) {
      }
      if (Array.isArray(p.skills)) {
        p.skills.length = 0;
        for (const s of st.skills) p.skills.push(s);
      }
      p.tempSkills = Object.assign({}, st.tempSkills);
      p.disabledSkills = Object.assign({}, st.disabledSkills);
      p.forbiddenSkills = Object.assign({}, st.forbiddenSkills);
      if (Array.isArray(p.hiddenSkills)) p.hiddenSkills = st.hiddenSkills.slice();
      if (Array.isArray(p.awakenedSkills)) p.awakenedSkills = st.awakenedSkills.slice();
      p.additionalSkills = Object.assign({}, st.additionalSkills);
      if (p.stat && st.stat) {
        for (const k in p.stat) delete p.stat[k];
        Object.assign(p.stat, st.stat);
      } else p.stat = st.stat;
      if (p.storage) {
        for (const k in p.storage) delete p.storage[k];
        Object.assign(p.storage, st.storage);
      }
      if (Array.isArray(p.actionHistory) && Array.isArray(st.history)) {
        if (p.actionHistory.length > st.history.length) p.actionHistory.splice(st.history.length, p.actionHistory.length - st.history.length);
        for (let i = 0; i < st.history.length && i < p.actionHistory.length; i++) {
          const entry = p.actionHistory[i], rec = st.history[i];
          if (!entry || !rec) continue;
          for (const k in rec) {
            if (Array.isArray(entry[k]) && entry[k].length > rec[k]) entry[k].splice(rec[k], entry[k].length - rec[k]);
          }
        }
      }
      try {
        if (typeof p.update === "function") p.update();
        if (p.node && p.node.count) p.node.count.innerHTML = typeof p.countCards === "function" ? p.countCards("h") : 0;
      } catch (e) {
      }
    }
    try {
      const dbg = _status.smartDebug;
      if (dbg) {
        for (const k in snap.dbgLens || {}) {
          if (Array.isArray(dbg[k]) && dbg[k].length > snap.dbgLens[k]) dbg[k].splice(snap.dbgLens[k], dbg[k].length - snap.dbgLens[k]);
        }
      }
    } catch (e) {
    }
    try {
      const history = _status.globalHistory;
      if (history) {
        if (history.length > snap.histLen) history.splice(snap.histLen, history.length - snap.histLen);
        const cur = history.length ? history[history.length - 1] : null;
        if (cur) {
          for (const k in snap.curLens || {}) {
            if (Array.isArray(cur[k]) && cur[k].length > snap.curLens[k]) cur[k].splice(snap.curLens[k], cur[k].length - snap.curLens[k]);
          }
        }
      }
    } catch (e) {
    }
    try {
      if (_status.discarded && Array.isArray(snap.discarded)) {
        _status.discarded.clear();
        for (const c of snap.discarded) _status.discarded.add(c);
      }
      if (snap.pileTop) _status.pileTop = snap.pileTop;
    } catch (e) {
    }
    game._smartGuardCount = Object.assign({}, snap.guards);
    try {
      if (typeof ui.updateRoundNumber === "function" && ui.cardPile) ui.updateRoundNumber(game.roundNumber, ui.cardPile.childNodes.length);
    } catch (e) {
    }
    try {
      if (ui.selected) {
        for (const k of ["cards", "buttons", "targets"]) {
          if (Array.isArray(ui.selected[k])) ui.selected[k].length = 0;
        }
      }
      const evt = _status.event;
      if (evt) {
        delete evt._cardChoice;
        delete evt._buttonChoice;
        delete evt._targetChoice;
        delete evt._skillChoice;
      }
      if (typeof ui.updatehl === "function") ui.updatehl();
      if (typeof ui.update === "function") ui.update();
      if (typeof game.check === "function") game.check();
    } catch (e) {
    }
    _status.smartUndo = null;
    get.smartBump("undo");
    get.smartLogEvent("undo", me, state.what + " 已撤回");
    const vfy = get.smartUndoVerify(snap);
    const problems = vfy.problems || [];
    const afterHand = me.countCards("h"), afterPile = ui.cardPile ? ui.cardPile.childNodes.length : 0;
    get.smartUndoLog({
      round: game.roundNumber || 0,
      who: get.translation(me) || me.name,
      id: me.identity || "-",
      what: String(state.what || "出牌"),
      ok: problems.length === 0,
      hand: beforeHand + "→" + afterHand,
      pile: beforePile + "→" + afterPile,
      hp: me.hp + "/" + me.maxHp,
      problems: problems.slice(0, 5).join("；"),
      ghosts: vfy.ghosts || 0
    });
    if (problems.length) return { ok: false, retry: false, msg: "已撤回【" + state.what + "】，但自检发现异常：\n" + problems.slice(0, 6).join("\n") + "\n把这句话截图发我。" };
    return { ok: true, retry: false, msg: "已撤回【" + state.what + "】：牌回到手里，体力 / 手牌 / 装备 / 牌堆都回到这一步之前，可以重新出。" };
  }
  /** 幂等挂载：把玩家"使用牌 / 发动技能"的方法包一层，动作前拍快照（每局只装一次） */
  smartHookUndo() {
    if (typeof game === "undefined" || !game) return false;
    if (!lib.element || !lib.element.Player || !lib.element.Player.prototype) return false;
    const proto = lib.element.Player.prototype;
    let ok = true;
    const wrap = (name, isSkill) => {
      const orig = proto[name];
      if (typeof orig !== "function") {
        ok = false;
        return;
      }
      if (orig._smartUndoWrapped) return;
      const wrapped = function() {
        try {
          if (get.smartUndoAllowed && get.smartUndoAllowed(this)) {
            const arg = arguments[0];
            const what = isSkill ? get.translation(String(arg)) || "技能" : get.smartUndoCardName(arg);
            get.smartUndoBefore(this, what);
          }
        } catch (e) {
        }
        return orig.apply(this, arguments);
      };
      wrapped._smartUndoWrapped = true;
      proto[name] = wrapped;
    };
    wrap("useCard", false);
    wrap("useSkill", true);
    if (ok) game._smartUndoHooked = true;
    return ok;
  }
  /**
   * 修208（用户口径）：【国色】【断粮】这类「把牌当乐不思蜀 / 兵粮寸断」的转化技能，原版挑牌门槛是
   * check(card) = 6 − get.value(card)，无懈可击基准值 6 正好得 0 → 被当成不划算，1 血手牌溢出的黄月英
   * 于是把 无懈♦Q 留住、国色被取消，最后弃牌阶段把 ♦Q 无懈弃掉。
   * 只在这张牌「反正要弃」时按收益放宽：
   *   ① 出牌阶段手牌溢出：player.needsToDiscard() > 0；
   *   ② 用弃牌阶段同一把尺 get.useful 排序，这张牌排不进能留下的前 N 张（N = getHandcardLimit）；
   *   ③ 有能贴的敌人（player.canUse(vcard,p) 自带判定区 / 兵粮距离限制、态度 < −0.5），
   *      且 smartDelayLethalTarget 不让位（这回合能直接打死可贴目标就不贴）；
   *   满足且转成乐 / 兵对某个可贴敌人的 get.effect > 0 → 返回 6（在多张同花色牌里优先被用掉）。
   * 其它任何情况原样返回原版结果。只包运行时 lib.skill[x].check，不改 character/*.js。
   * 幂等：首次在 get.order 遇到该技能名时惰性包一层，已包过（_smart208）直接跳过。
   */
  smartEnsureDelayViewAsCheck208(skill) {
    try {
      if (typeof skill !== "string" || !skill) return;
      const info = lib.skill && lib.skill[skill];
      if (!info || typeof info.check !== "function" || info.check._smart208) return;
      const va = info.viewAs;
      if (!va || typeof va !== "object" || (va.name !== "lebu" && va.name !== "bingliang")) return;
      if (info.trigger || info.filterTarget) return;
      const orig = info.check;
      const wrapped = function (card) {
        let base;
        try {
          base = orig.apply(this, arguments);
        } catch (e208a) {
          base = 0;
        }
        try {
          if (lib.smartAI === false) return base;
          if (get._smartDelayCheck208 === true) return base;
          if (!card || typeof card !== "object" || !card.name) return base;
          const player = (_status.event && _status.event.player) || get.player();
          if (!player || typeof player.needsToDiscard !== "function") return base;
          if (!(player.needsToDiscard() > 0)) return base;
          if (get.position(card) !== "h") return base;
          let limit = 0;
          try {
            limit = typeof player.getHandcardLimit === "function" ? player.getHandcardLimit() : player.hp;
          } catch (e208b) {
            limit = player.hp;
          }
          limit = Math.max(0, (limit || 0) + 0);
          const hand = (player.getCards && player.getCards("h")) || [];
          const rows = [];
          const cardid = card.cardid;
          for (const c208 of hand) {
            let u208 = 0;
            try {
              u208 = get.useful(c208, player);
              if (typeof u208 !== "number") u208 = 0;
            } catch (e208c) {
              try {
                u208 = get.useful_raw(c208, player) || 0;
              } catch (e208c2) {
                u208 = 0;
              }
            }
            rows.push({ c: c208, u: u208, hit: c208 === card || (c208 && cardid != null && c208.cardid === cardid) });
          }
          rows.sort((a, b) => b.u - a.u);
          let idx208 = -1;
          for (let i208 = 0; i208 < rows.length; i208++) {
            if (rows[i208].hit) {
              idx208 = i208;
              break;
            }
          }
          // 排进能留下的前 limit 张（或没找到这张牌）→ 不是“反正要弃”的那批 → 原版
          if (idx208 < 0 || idx208 < limit) return base;
          const vcard = get.autoViewAs({ name: va.name }, [card]);
          const oldBump208 = get._smartNoBump208;
          const oldTrace208 = get._smartNoTrace207;
          const oldChk208 = get._smartDelayCheck208;
          let best = 0;
          try {
            get._smartNoBump208 = true;
            get._smartNoTrace207 = true;
            get._smartDelayCheck208 = true;
            // 这回合能直接打死可贴目标 → 让位，原版
            let lethal = false;
            try {
              lethal = typeof get.smartDelayLethalTarget === "function" && get.smartDelayLethalTarget(player, vcard);
            } catch (e208l) {
              lethal = false;
            }
            if (lethal) return base;
            for (const p208 of (game && game.players) || []) {
              if (!p208 || p208 === player) continue;
              if (typeof p208.isAlive === "function" && !p208.isAlive()) continue;
              let att = 0;
              try {
                att = get.attitude(player, p208) || 0;
              } catch (e208d) {
                att = 0;
              }
              if (!(att < -0.5)) continue;
              let can = false;
              try {
                can = !!player.canUse(vcard, p208);
              } catch (e208e) {
                can = false;
              }
              if (!can) continue;
              let eff = 0;
              try {
                eff = get.effect(p208, vcard, player, player) || 0;
              } catch (e208f) {
                eff = 0;
              }
              if (eff > best) best = eff;
            }
          } finally {
            get._smartNoBump208 = oldBump208;
            get._smartNoTrace207 = oldTrace208;
            get._smartDelayCheck208 = oldChk208;
          }
          if (best > 0) {
            try {
              get.smartBump("delayViewAsGo208");
            } catch (e208g) {
            }
            return 6;
          }
        } catch (e208z) {
        }
        return base;
      };
      wrapped._smart208 = true;
      wrapped._smartOrig208 = orig;
      info.check = wrapped;
    } catch (e208) {
    }
  }
  /**
   * 修211（用户口径）：【驱虎】荀彧找袁绍拼点，赢了强制袁绍攻击范围内一人受 1 点伤害——
   * 原版 ai.result.target 在「拼点对象攻击范围内有人可打、但没有任何 get.damageEffect>0 的正收益目标」时
   * 返回 0（不亏不赚），0 分技能仍会被出，赢了拼点后 chooseTarget(forced) 只能从队友里挑一个挨打。
   * 这里只在这种情况下返回 −1（没有正收益目标就不驱虎）；有正收益目标、没有候选目标、或原版已给负分时原样返回。
   * 只改运行时 lib.skill.quhu.ai.result.target（幂等，_smart211），不动 character/shenhua.js（不在热更清单）。
   */
  smartEnsureQuhuAi211(skill) {
    try {
      if (skill !== "quhu") return;
      const info = lib.skill && lib.skill.quhu;
      if (!info || !info.ai || !info.ai.result || typeof info.ai.result.target !== "function") return;
      if (info.ai.result.target._smart211) return;
      const orig = info.ai.result.target;
      const wrapped = function (player, target) {
        let base;
        try {
          base = orig.apply(this, arguments);
        } catch (e211a) {
          return 0;
        }
        try {
          if (lib.smartAI === false) return base;
          if (base !== 0) return base;
          if (!player || !target || typeof target.inRange !== "function") return base;
          if (typeof get.damageEffect !== "function") return base;
          const players211 = typeof game.filterPlayer === "function" ? game.filterPlayer() : (game.players || []);
          let hasAny211 = false, hasPos211 = false;
          for (const p211 of players211) {
            if (!p211 || p211 === target || p211 === player) continue;
            if (!target.inRange(p211)) continue;
            hasAny211 = true;
            let de211 = 0;
            try {
              de211 = get.damageEffect(p211, target, player) || 0;
            } catch (e211b) {
              de211 = 0;
            }
            if (de211 > 0) { hasPos211 = true; break; }
          }
          if (hasAny211 && !hasPos211) {
            try { get.smartBump("quhuNoPos211"); } catch (e211c) { }
            return -1;
          }
        } catch (e211z) {
        }
        return base;
      };
      wrapped._smart211 = true;
      wrapped._smartOrig211 = orig;
      info.ai.result.target = wrapped;
    } catch (e211) {
    }
  }
  order(item, player = get.player() || game.me) {
    if (typeof item === "string") get.smartEnsureDelayViewAsCheck208(item);
    if (typeof item === "string") get.smartEnsureQuhuAi211(item);
    let cache = CacheContext.requireCacheContext();
    var info = get.info(item);
    if (!info) {
      return -1;
    }
    var aii = info.ai;
    var order;
    if (aii && aii.order) {
      order = aii.order;
    } else if (aii && aii.basic) {
      order = aii.basic.order;
    }
    if (order == void 0) {
      order = get.smartOrderFallback(item, info);
      if (order == void 0) {
        return -1;
      }
    }
    var num = order;
    if (typeof order == "function") {
      num = order(item, player);
    }
    num += get.smartOrderBonus(item, player);
    num += get.smartOrderMemoryBonus(item, player);
    if (typeof item === "object" && player && ["lebu", "bingliang", "shandian"].indexOf(item.name) >= 0) {
      try {
        const delay = get.smartDelayEV(player, item);
        num += Math.max(0, Math.min(3.5, delay.ev / 1.6));
      } catch (e) {
      }
    }
    if (typeof item === "object" && player && !_status._smartBeamCalc) {
      try {
        const beam = get.smartBeam(player);
        if (beam.best && beam.best.card === item) num += Math.max(0.2, Math.min(1, beam.best.total / 10));
      } catch (e) {
      }
    }
    if (typeof item === "object" && player && get.smartConfig().mode !== "fair" && !_status._smartMCTSCalc) {
      try {
        const mcts = get.smartMCTS(player);
        if (mcts.best && mcts.best.card === item) num += Math.max(0.15, Math.min(0.8, mcts.iterations / 100));
      } catch (e) {
      }
    }
    if (typeof item == "object" && player) {
      num = game.checkMod(player, item, num, "aiOrder", player);
    }
    return num;
  }
  result(item, skill) {
    // 修148（用户口径①）：取消所有硬拦截，目标估值完全交给态度/收益。开关默认置位，旧拦截层整段失效。
    if (lib.smartHardGateOff148 === void 0) lib.smartHardGateOff148 = true;
    var result;
    var info = get.info(item);
    if (info.ai) {
      result = get.copy(info.ai.result);
    }
    if (typeof result == "function") {
      result = result(item);
    }
    if (!result) {
      result = {};
    }
    if (skill) {
      var info2 = get.info(skill);
      if (info2.ai) {
        info2 = info2.ai.result;
        for (var i in info2) {
          result[i] = info2[i];
        }
      }
    }
    var smartZhuCard = typeof item === "object" && item && typeof item.name === "string" ? item.name : "";
    if (smartZhuCard === "huogong" && !result.smartHuogongAllyGuard) {
      result.smartHuogongAllyGuard = true;
      // 修107：撤掉修79 那层「火攻对友人直接在 filterTarget 封死」。
      // 用户口径：任何情况下都不要硬锁界面上的正常出牌，只能在算法里改态度/估值去影响行动。
      // 那一层会让火攻在手里变成点不动的废牌（目标全灰），连带技能转化也出不去；
      // 现在把 filterTarget 还原成原版，对友军的判断交给下面的估值层（att>0 直接 −100，内奸另有小打口子）。
      const hgInfo = lib.card && lib.card.huogong;
      if (hgInfo && hgInfo.smartOrigFilterTarget) {
        hgInfo.filterTarget = hgInfo.smartOrigFilterTarget;
        delete hgInfo.smartOrigFilterTarget;
        get.smartBump("huogongUnlock");
      }
    }
    if (lib.smartHardGateOff148 !== true && smartZhuCard && get.smartZhuDamageNames().indexOf(smartZhuCard) >= 0 && !result.smartZhuGuard) {
      result.smartZhuGuard = true;
      var smartZhuOrigTarget = result.target;
      result.target = function(player, target) {
        if (typeof _status !== "undefined" && _status._smartAoeCalc) {
          if (typeof smartZhuOrigTarget === "function") return smartZhuOrigTarget.apply(this, arguments);
          if (typeof smartZhuOrigTarget === "number") return smartZhuOrigTarget;
          return 0;
        }
        if (player && target && target !== player && target.identity === "zhu") {
          if (player.identity === "nei") {
            const fanAlive = get.smartFansLeft(player);
            if (fanAlive > 0) {
              // 修99：内奸打不打主公，交给他自己的态度判断（态度已经按天平给了方向）。
              // 原来这里用 smartNeiMayHitZhu 的一串硬阈值一票否决（主公血≥4、内奸血>1、bias≥0.35），
              // 结果内奸只要残血、或局势没到明显偏斜，就整局碰不了主公——牌桌上"内奸永不杀主"。
              let neiAttZhu99 = 0;
              try {
                neiAttZhu99 = get.attitude(player, target);
              } catch (e) {
                neiAttZhu99 = 0;
              }
              if (neiAttZhu99 < -0.8 && get.smartZhuAoeNames().indexOf(smartZhuCard) < 0) {
                get.smartBump("neiZhu");
                return -Math.min(4, Math.abs(neiAttZhu99));
              }
              if (get.smartZhuAoeNames().indexOf(smartZhuCard) >= 0) {
                let netOk = false;
                try {
                  const netC = get.smartAoeNet(item && typeof item === "object" && item.name ? item : { name: smartZhuCard }, player);
                  netOk = !!(netC && netC.ok);
                } catch (e) {
                  netOk = false;
                }
                if (netOk) {
                  get.smartBump("zhuAoeFree");
                  return -3;
                }
                get.smartBump("zhuAoe");
                return -200;
              }
              get.smartBump("zhu");
              return -30;
            }
          } else if (player.identity === "zhong" || player.identity === "mingzhong") {
            if (get.smartZhuAoeNames().indexOf(smartZhuCard) >= 0) {
              let netOk2 = false;
              try {
                const netC2 = get.smartAoeNet(item && typeof item === "object" && item.name ? item : { name: smartZhuCard }, player);
                netOk2 = !!(netC2 && netC2.ok);
              } catch (e) {
                netOk2 = false;
              }
              if (netOk2) {
                get.smartBump("zhuAoeFree");
                return -3;
              }
              get.smartBump("zhuAoe");
              return -200;
            }
            get.smartBump("zhu");
            return -30;
          }
        }
        if (typeof smartZhuOrigTarget === "function") return smartZhuOrigTarget.apply(this, arguments);
        if (typeof smartZhuOrigTarget === "number") return smartZhuOrigTarget;
        return 0;
      };
    }
    if (lib.smartHardGateOff148 !== true && smartZhuCard === "jiedao" && !result.smartJiedaoBoost) {
      // 修24：借刀杀人的目标评分按"出牌人视角"重算。
      // 敌方手里有武器、且他能杀到一个敌方 -> 他杀谁我们都赚（杀了掉血，不杀交武器）。
      // 只对敌方武器手生效；友方武器手保留原判。
      result.smartJiedaoBoost = true;
      var smartJiedaoOrigTarget = result.target;
      result.target = function(player, target) {
        try {
          if (player && target && target !== player && typeof game !== "undefined" && game.players) {
            var jdAttH = get.attitude(player, target);
            if (jdAttH < -1) {
              var jdEnemyVictim = false;
              var jdAllyVictim = false;
              for (var ji = 0; ji < game.players.length; ji++) {
                var jp = game.players[ji];
                if (!jp || jp === target || typeof jp.isAlive === "function" && !jp.isAlive()) continue;
                var jdOk = false;
                try {
                  jdOk = target.inRange(jp) && lib.filter.targetEnabled({ name: "sha" }, target, jp);
                } catch (e) {
                  jdOk = false;
                }
                if (!jdOk) continue;
                var jdAttV = get.attitude(player, jp);
                if (jdAttV < -1) jdEnemyVictim = true;
                else if (jdAttV > 1) jdAllyVictim = true;
              }
              if (jdEnemyVictim) {
                get.smartBump("jiedaoBoost");
                return -6;
              }
              if (jdAllyVictim) return 4;
            }
          }
        } catch (e) {
        }
        if (typeof smartJiedaoOrigTarget === "function") return smartJiedaoOrigTarget.apply(this, arguments);
        if (typeof smartJiedaoOrigTarget === "number") return smartJiedaoOrigTarget;
        return 0;
      };
    }
    if (lib.smartHardGateOff148 !== true && smartZhuCard === "tao" && !result.smartTaoGuard) {
      result.smartTaoGuard = true;
      var smartTaoOrigTarget = result.target;
      result.target = function(player, target) {
        if (player && target && target !== player) {
          var pc = get.smartCampOf(player);
          var tc = "?";
          try {
            var tKnown = get.smartKnowId(player, target);
            if (tKnown) tc = get.smartCampOf({ identity: tKnown });
          } catch (e) {
            tc = "?";
          }
          if (pc !== "?" && tc !== "?") {
            if (pc === "M" && tc === "N") {
              get.smartBump("tao");
              return -20;
            }
            if (pc === "F" && tc === "M") {
              get.smartBump("tao");
              return -20;
            }
            if (pc === "N" && tc === "M" && player.hp <= 2 && (target.hp || 0) >= 3) {
              get.smartBump("tao");
              return -8;
            }
          }
          // 修100：主公已经认定/正在下手的目标，忠臣不要救。
          // r0724 实测：张角(主) 第7轮已经把鲁肃(内) 点成内、并拿杀压到 1 血，
          // 伊籍(忠) 还去 rescue——主公当场判死的内，救回来就是替主公留个隐患。
          // 判据只用公开信息：主公自己的内奸认定（弃牌定案/排行）＋主公本轮真打过他。
          try {
            if (pc === "M" && target !== game.zhu && game && game.zhu && player !== game.zhu) {
              let zhuNei100 = null;
              try {
                zhuNei100 = get.smartNeiSuspect(game.zhu) || get.smartRankNei(game.zhu);
              } catch (e) {
                zhuNei100 = null;
              }
              let hitByZhu100 = false;
              try {
                hitByZhu100 = !!get.smartHitMe(game.zhu, target);
              } catch (e) {
                hitByZhu100 = false;
              }
              // 修101：他自己主动给反贼送过牌＝公开表了内，不管主公有没有点名，忠臣都不救。
              let helpF100t = 0;
              try {
                helpF100t = (get.smartTraitorParts(target) || {}).giftF || 0;
              } catch (e) {
                helpF100t = 0;
              }
              if (zhuNei100 === target || hitByZhu100 || helpF100t >= 1) {
                get.smartBump("taoMainFoe");
                return -20;
              }
            }
          } catch (e) {
          }
        }
        if (typeof smartTaoOrigTarget === "function") return smartTaoOrigTarget.apply(this, arguments);
        if (typeof smartTaoOrigTarget === "number") return smartTaoOrigTarget;
        return 0;
      };
    }
    if (smartZhuCard === "tao" && !result.smartTaoSelfUseGuard) {
      result.smartTaoSelfUseGuard = true;
      // 修192：原版桃 target_use 在主公低血时会让忠臣 hp=1 也留桃救主（return 0）；
      // 但若自己已经1血且手牌溢出，出牌阶段本应自吃桃。这里只在原版返回 <=0 的该窄条件下恢复原版正常值2，
      // 不改 card/standard.js，不影响濒死、救别人、2血以上或未溢出的留桃逻辑。
      var smartTaoOrigTargetUse = result.target_use;
      if (typeof smartTaoOrigTargetUse === "function" || typeof smartTaoOrigTargetUse === "number") {
        result.target_use = function(player, target, card, linking) {
          var taoUse192 = typeof smartTaoOrigTargetUse === "function" ? smartTaoOrigTargetUse.apply(this, arguments) : smartTaoOrigTargetUse;
          try {
            if (taoUse192 <= 0 && target === player && player && player.hp === 1 && !linking && typeof player.isDamaged === "function" && player.isDamaged() && typeof player.isPhaseUsing === "function" && player.isPhaseUsing() && typeof player.needsToDiscard === "function" && player.needsToDiscard(0) > 0) {
              try { get.smartBump("taoSelfUse192"); } catch (e192b) {
              }
              return 2;
            }
          } catch (e192) {
          }
          return taoUse192;
        };
      }
    }
    var smartNeiCard = typeof item === "object" && item && typeof item.name === "string" ? item.name : "";
    const smartNeiAtk = ["sha", "juedou", "huogong", "jiedao", "qizha", "jinglei"];
    if (lib.smartHardGateOff148 !== true && smartNeiCard && smartNeiAtk.indexOf(smartNeiCard) >= 0 && !result.smartNeiGuard) {
      result.smartNeiGuard = true;
      var smartNeiOrigTarget = result.target;
      result.target = function(player, target) {
        var smartNeiKnown = null;
        try {
          smartNeiKnown = get.smartKnowId(player, target);
        } catch (e) {
          smartNeiKnown = null;
        }
        if (player && target && target !== player && smartNeiKnown === "nei") {
          var nc = get.smartCampOf(player);
          var foeAlive = 0;
          for (const p of game && game.players || []) {
            if (!p || p === player) continue;
            if (typeof p.isAlive === "function" && !p.isAlive()) continue;
            if (!get.smartIsFoe(player, p)) continue;
            const known = get.smartKnowId(player, p);
            const fc = known ? get.smartCampOf({ identity: known }) : nc === "M" ? "F" : "M";
            if (nc === "M" && fc === "F" || nc === "F" && fc === "M") foeAlive++;
          }
          if (nc === "M" || nc === "F") {
            let evdScore = 0;
            try {
              evdScore = get.smartNeiEvidence(target, player).score;
            } catch (e) {
              evdScore = 0;
            }
            if (evdScore >= 2) {
              get.smartBump("neiEvidence");
              if (typeof smartNeiOrigTarget === "function") return smartNeiOrigTarget.apply(this, arguments);
              if (typeof smartNeiOrigTarget === "number") return smartNeiOrigTarget;
              return 0;
            }
            let neiM = false, neiOpen = false;
            try {
              neiM = get.smartNeiMenace(target, nc, player);
            } catch (e) {
            }
            try {
              neiOpen = get.smartNeiFinishable(target);
            } catch (e) {
            }
            if (neiM || neiOpen) {
              get.smartBump(neiM ? "neiPass" : "neiOpen");
              if (typeof smartNeiOrigTarget === "function") return smartNeiOrigTarget.apply(this, arguments);
              if (typeof smartNeiOrigTarget === "number") return smartNeiOrigTarget;
              return 0;
            }
          }
          if (nc === "M" && foeAlive >= 1) {
            get.smartBump("nei");
            return -30;
          }
          if (nc === "F" && foeAlive >= 2) {
            get.smartBump("nei");
            return -20;
          }
          if (nc === "F" && foeAlive === 1) {
            get.smartBump("nei");
            return -8;
          }
        }
        if (typeof smartNeiOrigTarget === "function") return smartNeiOrigTarget.apply(this, arguments);
        if (typeof smartNeiOrigTarget === "number") return smartNeiOrigTarget;
        return 0;
      };
    }
    var smartKuangCard = typeof item === "object" && item && typeof item.name === "string" ? item.name : "";
    if (lib.smartHardGateOff148 !== true && smartKuangCard === "sha" && !result.smartKuangGuard) {
      result.smartKuangGuard = true;
      var smartKuangOrigTarget = result.target;
      result.target = function(player, target) {
        if (player && target && target !== player && player.hasSkill && typeof player.hasSkill === "function") {
          var hasKuang = false;
          try {
            hasKuang = player.hasSkill("stdkuangfu") && !player.hasSkill("stdkuangfu_used");
          } catch (e) {
            hasKuang = false;
          }
          if (hasKuang && typeof player.hp === "number" && typeof target.hp === "number") {
            var kMyHp = player.hp;
            var kThp = target.hp;
            if (kThp >= kMyHp) {
              var kHeal = 0;
              try {
                kHeal = player.countCards("h", "tao") + player.countCards("h", "jiu");
              } catch (e) {
                kHeal = 0;
              }
              if (kMyHp <= 1 && kHeal <= 0) {
                get.smartBump("kuangGuard");
                return -70;
              }
              if (kMyHp <= 1) {
                get.smartBump("kuangGuard");
                return -40;
              }
              if (kMyHp <= 2 && kHeal <= 0) {
                get.smartBump("kuangGuard");
                return -14;
              }
              if (kMyHp <= 2) {
                get.smartBump("kuangGuard");
                return -6;
              }
            }
          }
        }
        if (typeof smartKuangOrigTarget === "function") return smartKuangOrigTarget.apply(this, arguments);
        if (typeof smartKuangOrigTarget === "number") return smartKuangOrigTarget;
        return 0;
      };
    }
    var smartHealKey = typeof item === "string" ? item : item && item.name || "";
    if (lib.smartAI !== false && ["jieyin", "qingnang"].indexOf(smartHealKey) >= 0 && !result.smartHealGuard) {
      result.smartHealGuard = true;
      var smartHealOrigPlayer = result.player;
      var smartHealOrigTarget = result.target;
      result.player = function(player) {
        var base = 0;
        if (typeof smartHealOrigPlayer === "function") {
          try {
            base = smartHealOrigPlayer(player) || 0;
          } catch (e) {
            base = 0;
          }
        } else if (typeof smartHealOrigPlayer === "number") base = smartHealOrigPlayer;
        if (player && player.hp >= player.maxHp) base -= 3;
        return base;
      };
      result.target = function(player, target) {
        if (player && target && target === player) {
          // 修33：青囊/结姻先保自己。自己的血就是自己的行动力，华佗更是"红牌＝急救＝命"。
          const selfMiss = Math.max(0, (player.maxHp || 0) - (player.hp || 0));
          if (!selfMiss) return -4;
          return 5 + selfMiss * 2 + (player.hp <= 1 ? 8 : 0);
        }
        if (player && target && target !== player) {
          let att = 0;
          try {
            att = get.attitude(player, target);
          } catch (e) {
            att = 0;
          }
          // 修182：effect_use 最后会乘目标态度，负态度目标返回负数会被乘成正收益；这里给 0 才是真拦截。
          if (att < 0) {
            get.smartBump("healGuard152");
            return 0;
          }
          const tMiss = Math.max(0, (target.maxHp || 0) - (target.hp || 0));
          if (!tMiss) return -8;
          let v = att > 0 ? 1 + Math.min(6, att) * 0.35 : 0.2;
          // 血越低越是"技能发不动"的临界点，优先补这些人
          if (target.hp <= 1) v += 4;
          else if (target.hp <= 2) v += 1.5;
          // 修186：青囊一次只能给一个目标回血，自己残血时要优先顾自己，所以扣队友目标分；
          // 结姻是自己和目标同时回血，不存在“给队友就抢了自己的治疗”，不能再套这档扣分，
          // 否则自己1血时队友会被扣成负目标分，反而排到敌人（目标分被清零后仍有自愈底分）后面。
          if (smartHealKey !== "jieyin") {
            if (player.hp <= 1) v -= 6;
            else if (player.hp < player.maxHp) v -= 1.5;
          }
          try {
            if (player.hasSkill("jijiu")) {
              const red = player.getCards("h").filter((c) => get.color(c) === "red").length;
              // 修194d：只压真正非友方目标；对 2.5 态度软友军的 1 点治疗原本 1.875 分，扣 2 会变负数。
              if (red <= 2 && att < 2) v -= 2;
            }
          } catch (e) {
          }
          return Math.min(7, v);
        }
        if (typeof smartHealOrigTarget === "function") {
          try {
            return smartHealOrigTarget.apply(this, arguments);
          } catch (e) {
            return 0;
          }
        }
        if (typeof smartHealOrigTarget === "number") return smartHealOrigTarget;
        return 0;
      };
    }
    var smartKey = typeof item === "string" ? item : item && (item.name || item.key) || "";
    if (lib.smartHardGateOff148 !== true && ["fanjian", "lijian", "tiaoxin", "gongxin", "qixi", "mizhao", "quji"].indexOf(smartKey) >= 0 && !result.smartFoeGuard) {
      result.smartFoeGuard = true;
      var smartOrigTarget = result.target;
      result.target = function(player, target) {
        if (target && target !== player) {
          var smartA = 0;
          const smartQuietOld = _status.smartLogQuiet;
          _status.smartLogQuiet = true;
          try {
            smartA = get.attitude(player, target);
          } catch (e) {
            smartA = 0;
          } finally {
            _status.smartLogQuiet = smartQuietOld;
          }
          if (smartA >= 0) return -10;
        }
        if (typeof smartOrigTarget === "function") return smartOrigTarget.apply(this, arguments);
        if (typeof smartOrigTarget === "number") return smartOrigTarget;
        return 0;
      };
    }
    var smartAllyKey = typeof item === "object" && item && typeof item.name === "string" ? item.name : typeof item === "string" ? item : "";
    if (lib.smartHardGateOff148 !== true && smartAllyKey && !result.smartAllyGuard) {
      var smartAllyDmg = ["sha", "juedou", "huogong", "qizha", "nanman", "wanjian", "luanwu"];
      var smartAllyCtrl = ["shunshou", "guohe", "lebu", "bingliang"];
      var smartAllyAoe = ["nanman", "wanjian", "luanwu"];
      if (smartAllyDmg.indexOf(smartAllyKey) >= 0 || smartAllyCtrl.indexOf(smartAllyKey) >= 0) {
        result.smartAllyGuard = true;
        var smartAllyOrigTarget = result.target;
        result.target = function(player, target) {
          if (player && target && target !== player && target.identity) {
            var smartAllyA = player.identity;
            var smartAllyB = null;
            try {
              smartAllyB = get.smartKnowId(player, target);
            } catch (e) {
              smartAllyB = null;
            }
            var smartAllyMain = function(x) {
              return x === "zhu" || x === "zhong" || x === "mingzhong";
            };
            var smartAllySame = smartAllyMain(smartAllyA) && smartAllyMain(smartAllyB) || smartAllyA === "fan" && smartAllyB === "fan";
            if (smartAllySame) {
              var smartAllyHelp = false;
              var smartAllyLightning = false;
              if ((smartAllyKey === "guohe" || smartAllyKey === "shunshou") && typeof target.getCards === "function") {
                try {
                  const smartJNames = (target.getCards("j") || []).map((c) => c && c.name);
                  smartAllyHelp = smartJNames.some((n) => n === "lebu" || n === "bingliang");
                  smartAllyLightning = !smartAllyHelp && smartJNames.indexOf("shandian") >= 0;
                } catch (e) {
                  smartAllyHelp = false;
                  smartAllyLightning = false;
                }
              }
              if (smartAllyLightning) return -25;
              if (!smartAllyHelp) {
                // 修105：队友的白银狮子＝价值 1 血，顺/拆它是帮忙，不是内斗
                var smartAllyLion = 0;
                try {
                  if (typeof get.smartLionGift === "function" && (smartAllyKey === "guohe" || smartAllyKey === "shunshou")) smartAllyLion = get.smartLionGift(player, target);
                } catch (e) {
                  smartAllyLion = 0;
                }
                if (smartAllyLion > 0) {
                  get.smartBump("lionGift");
                  return smartAllyLion;
                }
                if (smartAllyAoe.indexOf(smartAllyKey) >= 0) return -200;
                if (smartAllyB === "zhu") return -30;
                if (smartAllyKey === "lebu" || smartAllyKey === "bingliang") return -60;
                return -20;
              }
            }
          }
          if (typeof smartAllyOrigTarget === "function") return smartAllyOrigTarget.apply(this, arguments);
          if (typeof smartAllyOrigTarget === "number") return smartAllyOrigTarget;
          return 0;
        };
      }
    }
    if (lib.smartHardGateOff148 !== true && (smartZhuCard === "shunshou" || smartZhuCard === "guohe") && !result.smartZhuStealGuard) {
      // 修18：顺手牵羊/过河拆桥 不要对着明确友方用（态度 >=2.5 且对方判定区没牌可拆）
      result.smartZhuStealGuard = true;
      const smartStealOrig = result.target;
      result.target = function(player2, target2) {
        if (player2 && target2 && target2 !== player2) {
          let att2 = 0;
          try {
            att2 = get.attitude(player2, target2);
          } catch (e) {
            att2 = 0;
          }
          // 修77：原来只在"态度 >= 2.5"时拦，0.3~2.4 的疑似友方照样会被顺/拆手牌装备，
          // 看着就是"同伙之间互相顺手牵羊"。现在态度一转为正就只允许一种用法：
          // 帮他清判定区（乐/兵/闪电这类延时锦囊），其余一律按 −30 否掉。
          if (att2 > 0.3) {
            // 修105：队友穿白银狮子、血又不满 —— 拿走它是给他回血，不是内斗。
            let lion2 = 0;
            try {
              if (typeof get.smartLionGift === "function") lion2 = get.smartLionGift(player2, target2);
            } catch (e) {
              lion2 = 0;
            }
            if (lion2 > 0) {
              get.smartBump("lionGift");
              return lion2;
            }
            let judge2 = 0;
            try {
              judge2 = typeof target2.countCards === "function" ? target2.countCards("j") : 0;
            } catch (e) {
              judge2 = 0;
            }
            if (!judge2) {
              get.smartBump("zhu");
              return -30;
            }
          }
        }
        if (typeof smartStealOrig === "function") return smartStealOrig.apply(this, arguments);
        if (typeof smartStealOrig === "number") return smartStealOrig;
        return 0;
      };
    }
    return result;
  }
  cacheEffectUse(target, card, player, player2, isLink) {
    let cache = CacheContext.requireCacheContext();
    return cache.get.effect_use(target, card, player, player2, isLink);
  }
  /**
   * 计算使用牌或技能时的AI效果分值。
   *
   * 与`effect`类似，但会优先读取`player_use`和`target_use`作为使用阶段的基础收益；
   * 随后叠加发动者和目标的技能修正、目标威胁度、血量、手牌数，以及自然伤害的连环传导收益。
   * 数值越高，表示该使用行为对评估立场越有利；数值越低，表示越不利。
   *
   * @param { Player } [target] - 被作用的目标；无目标牌可省略
   * @param { string | Card | VCard | CardBaseUIData } [card] - 要评估的牌、虚拟牌、技能名或可被当前事件推断的对象
   * @param { Player } [player] - 牌或技能的发动者；省略时取当前事件的玩家
   * @param { Player } [player2] - 评估立场；省略时以`player`立场评估
   * @param { boolean | Record<string, any> } [linking] - 是否正在计算连环传导，或传导计算时携带的上下文
   * @returns { number } 综合态度、技能和状态修正后的AI效果分值
   */
  effect_use(target, card, player, player2, linking) {
    const cache = CacheContext.requireCacheContext();
    try {
      get.smartInitZhuque180();
    } catch (e180i) {
    }
    const event = _status.event;
    let eventskill = null;
    if (player === void 0) {
      player = _status.event.player;
    }
    if (card && typeof card === "object" && "name" in card) {
      card = get.autoViewAs(card);
    }
    if (typeof card !== "string" && (typeof card !== "object" || !card.name)) {
      const skillinfo = get.info(event.skill);
      if (event.skill && skillinfo.viewAs === void 0) {
        card = _status.event.skill;
      } else {
        card = get.card();
        if (skillinfo && skillinfo.viewAs && card.name === skillinfo.viewAs.name) {
          eventskill = event.skill;
        }
      }
    }
    // 修193c：普通杀+朱雀羽扇打藤甲，按火杀同一张牌完整估价（不改原版 card/extra.js）。
    try {
      const fireCard193u = get.smartZhuqueFireCopy193(target, card, player, player2);
      if (fireCard193u) {
        const prevFire193u = get._smartZhuqueFire193;
        get._smartZhuqueFire193 = true;
        try {
          return get.effect_use(target, fireCard193u, player, player2, linking);
        } finally {
          get._smartZhuqueFire193 = prevFire193u;
        }
      }
    } catch (e193eu) {
    }
    const cardInfo = get.info(card);
    if (typeof card === "object" && cardInfo && cardInfo.changeTarget) {
      const targets = [target];
      cardInfo.changeTarget(player, targets);
      let eff = 0;
      for (const currentTarget of targets) {
        eff += cache.get.effect(currentTarget, card, player, player2, linking);
      }
      return eff;
    }
    const result = get.result(card, eventskill);
    let result1 = result.player_use || result.player;
    let result2 = result.target_use || result.target;
    if (typeof result1 === "function") {
      result1 = result1(player, target, card, linking);
    }
    if (typeof result2 === "function") {
      result2 = result2(player, target, card, linking);
    }
    if (typeof result1 !== "number") {
      result1 = 0;
    }
    if (typeof result2 !== "number") {
      result2 = 0;
    }
    let temp1;
    let temp2;
    let temp3;
    let temp01 = 0;
    let temp02 = 0;
    let threaten = 1;
    const skills1 = player.getSkills().concat(lib.skill.global);
    game.expandSkills(skills1);
    let zerotarget = false;
    let zeroplayer = false;
    for (const skill of skills1) {
      const info = get.info(skill);
      if (!info) {
        throw new Error(`${skill}不存在的技能`);
      }
      temp1 = info.ai;
      if (temp1 && typeof temp1.effect === "object" && typeof temp1.effect.player_use === "function") {
        temp1 = cache.delegate(temp1.effect).player_use(card, player, target, result1, linking);
      } else if (temp1 && typeof temp1.effect === "object" && typeof temp1.effect.player === "function") {
        temp1 = cache.delegate(temp1.effect).player(card, player, target, result1, linking);
      } else {
        temp1 = void 0;
      }
      if (typeof temp1 === "object") {
        if (temp1.length === 2 || temp1.length === 4) {
          result1 *= temp1[0];
          temp01 += temp1[1];
        }
        if (temp1.length === 4) {
          result2 *= temp1[2];
          temp02 += temp1[3];
        }
      } else if (typeof temp1 === "number") {
        result1 *= temp1;
      } else if (temp1 === "zeroplayer") {
        zeroplayer = true;
      } else if (temp1 === "zerotarget") {
        zerotarget = true;
      } else if (temp1 === "zeroplayertarget") {
        zeroplayer = true;
        zerotarget = true;
      }
    }
    if (target) {
      const skills2 = target.getSkills().concat(lib.skill.global);
      game.expandSkills(skills2);
      for (const skill of skills2) {
        const info = get.info(skill);
        if (!info) {
          throw new Error(`${skill}不存在的技能`);
        }
        temp2 = info.ai;
        if (temp2 && temp2.threaten) {
          temp3 = temp2.threaten;
        } else {
          temp3 = void 0;
        }
        if (temp2 && typeof temp2.effect === "function") {
          if (!player.hasSkillTag("ignoreSkill", true, {
            card,
            target,
            skill,
            isLink: linking
          })) {
            temp2 = cache.delegate(temp2).effect(card, player, target, result2, linking);
          } else {
            temp2 = void 0;
          }
        } else if (temp2 && typeof temp2.effect === "object" && typeof temp2.effect.target_use === "function") {
          if (!player.hasSkillTag("ignoreSkill", true, {
            card,
            target,
            skill,
            isLink: linking
          })) {
            temp2 = cache.delegate(temp2.effect).target_use(card, player, target, result2, linking);
          } else {
            temp2 = void 0;
          }
        } else if (temp2 && typeof temp2.effect === "object" && typeof temp2.effect.target === "function") {
          if (!player.hasSkillTag("ignoreSkill", true, {
            card,
            target,
            skill,
            isLink: linking
          })) {
            temp2 = cache.delegate(temp2.effect).target(card, player, target, result2, linking);
          } else {
            temp2 = void 0;
          }
        } else {
          temp2 = void 0;
        }
        if (typeof temp2 === "object") {
          if (temp2.length === 2 || temp2.length === 4) {
            result2 *= temp2[0];
            temp02 += temp2[1];
          }
          if (temp2.length === 4) {
            result1 *= temp2[2];
            temp01 += temp2[3];
          }
        } else if (typeof temp2 === "number") {
          result2 *= temp2;
        } else if (temp2 === "zeroplayer") {
          zeroplayer = true;
        } else if (temp2 === "zerotarget") {
          zerotarget = true;
        } else if (temp2 === "zeroplayertarget") {
          zeroplayer = true;
          zerotarget = true;
        }
        if (typeof temp3 === "object") {
          temp3 = temp3.target;
        }
        if (typeof temp3 === "function") {
          temp3 = temp3(player, target);
        }
        if (typeof temp3 === "number") {
          threaten *= temp3;
        }
      }
      result2 += temp02;
      result1 += temp01;
      if (typeof card === "object" && !result.ignoreStatus) {
        if (cache.get.attitude(player, target) < 0) {
          result2 *= Math.sqrt(threaten);
        } else {
          result2 *= Math.sqrt(Math.sqrt(threaten));
        }
        if (target.hp === 1) {
          result2 *= 2.5;
        }
        if (target.hp === 2) {
          result2 *= 1.8;
        }
        const countTargetCards = target.countCards("h");
        if (countTargetCards === 0) {
          if (get.tag(card, "respondSha") || get.tag(card, "respondShan")) {
            result2 *= 1.7;
          } else {
            result2 *= 1.5;
          }
        } else if (countTargetCards === 1) {
          result2 *= 1.3;
        } else if (countTargetCards === 2) {
          result2 *= 1.1;
        } else if (countTargetCards >= 3) {
          result2 *= 0.5;
        }
        if (target.hp === 4) {
          result2 *= 0.9;
        } else if (target.hp === 5) {
          result2 *= 0.8;
        } else if (target.hp > 5) {
          result2 *= 0.6;
        }
      }
    } else {
      result2 += temp02;
      result1 += temp01;
      if (typeof card === "object" && !get.info(card)?.notarget) {
        console.warn("计算get.effect_use(", target, card, player, player2, linking, ")时缺少target参数");
      }
    }
    if (zeroplayer) {
      result1 = 0;
    }
    if (zerotarget) {
      result2 = 0;
    }
    let final = 0;
    if (player2) {
      let tAtt163 = target ? cache.get.attitude(player2, target) : 0;
      if (target) tAtt163 = get.smartExpectedTargetAtt163(player2, target, tAtt163, card);
      final = result1 * cache.get.attitude(player2, player) + (target ? result2 * tAtt163 : 0);
    } else {
      let tAtt163 = target ? cache.get.attitude(player, target) : 0;
      if (target) tAtt163 = get.smartExpectedTargetAtt163(player, target, tAtt163, card);
      final = result1 * cache.get.attitude(player, player) + (target ? result2 * tAtt163 : 0);
    }
    // 修184：目标技能/防具已把目标侧收益清零（如黑杀撞仁王盾、普杀撞藤甲），
    // 且出牌方没有额外收益时，这张牌对目标完全无效，直接按 0 分处理；
    // 不让后面的残血放大、记忆修正、修175档位把 0 重新抬成正分（chooseTarget 走这里）。
    if (zerotarget && Math.abs(result1) < 1e-9) {
      return 0;
    }
    if (!linking && target && !zerotarget && get.tag(card, "natureDamage")) {
      const info = get.info(card);
      if (!info || !info.ai || !info.ai.canLink) {
        if (target.isLinked()) {
          game.players.forEach((current) => {
            if (current !== target && current.isLinked()) {
              final += cache.get.effect(current, card, player, player2, { source: target });
            }
          });
        }
      } else {
        let canLink = info.ai.canLink(player, target, card);
        if (canLink) {
          if (typeof canLink !== "object") {
            canLink = {};
          }
          canLink.source = target;
          game.players.forEach((current) => {
            if (current !== target && current.isLinked()) {
              final += cache.get.effect(current, card, player, player2, canLink);
            }
          });
        }
      }
    }
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && target && !linking && typeof card === "object" && player && (!player2 || player2 === player)) {
      if (target !== player) {
        const guardName = card.name;
        const guardMainA = player.identity === "zhu" || player.identity === "zhong" || player.identity === "mingzhong";
        let guardIdB = null;
        try {
          guardIdB = get.smartKnowId(player, target);
        } catch (e) {
          guardIdB = null;
        }
        const guardMainB = guardIdB === "zhu" || guardIdB === "zhong" || guardIdB === "mingzhong";
        const guardSame = guardMainA && guardMainB || player.identity === "fan" && guardIdB === "fan";
        if (guardSame) {
          if (get.smartZhuDamageNames().indexOf(guardName) >= 0) {
            if (get.smartZhuAoeNames().indexOf(guardName) >= 0) return -60;
            return guardIdB === "zhu" ? -15 : -10;
          }
          if (guardName === "shunshou" || guardName === "guohe" || guardName === "lebu" || guardName === "bingliang") {
            let guardHelp = false;
            let guardLightning = false;
            if ((guardName === "guohe" || guardName === "shunshou") && typeof target.getCards === "function") {
              try {
                const guardJNames = (target.getCards("j") || []).map((c) => c && c.name);
                guardHelp = guardJNames.some((n) => n === "lebu" || n === "bingliang");
                guardLightning = !guardHelp && guardJNames.indexOf("shandian") >= 0;
              } catch (e) {
                guardHelp = false;
                guardLightning = false;
              }
            }
            if (guardLightning) return -12;
            if (!guardHelp) return -10;
          }
        } else if (player.identity === "zhu" || player.identity === "zhong" || player.identity === "mingzhong" || player.identity === "fan") {
          // 修100：拆/顺"不是自己人"头上的乐/兵/闪电＝替对手解控。
          // r0735 实测：诸葛亮(忠) 给张辽(反) 贴了乐，主公黄忠第2轮一张过河拆桥把乐拆了，
          // 等于主公亲手放反贼出牌。以前只判"拆队友头上的乐＝帮忙"，非队友这条完全没拦。
          if ((guardName === "guohe" || guardName === "shunshou") && typeof target.getCards === "function") {
            let foeJ100 = false;
            try {
              const jn100 = (target.getCards("j") || []).map((c) => c && c.name);
              foeJ100 = jn100.some((n) => n === "lebu" || n === "bingliang" || n === "shandian" || n === "fulei");
            } catch (e) {
              foeJ100 = false;
            }
            if (foeJ100 && !get.smartIsMate(player, target)) {
              get.smartBump("delayUnhelp");
              return -12;
            }
          }
        }
      }
    }
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && !linking && typeof card === "object" && player && (!player2 || player2 === player)) {
      if ((!target || target === player) && (card.name === "nanman" || card.name === "wanjian" || card.name === "luanwu")) {
        const aoeMainSelf = player.identity === "zhu" || player.identity === "zhong" || player.identity === "mingzhong";
        let aoeZhuSafe = false;
        try {
          aoeZhuSafe = !!(game && game.zhu && get.smartImmuneCard(card, player, game.zhu));
        } catch (e) {
          aoeZhuSafe = false;
        }
        if (aoeMainSelf && !aoeZhuSafe && game && game.zhu && game.zhu.isAlive && game.zhu.isAlive()) return -8;
      }
    }
    // 修79：火攻对"自己人"一律硬闸。火攻的 result.target 是常数 -1.15，本该被态度放大成负分；
    // 但只要前面任何一条分支把它改写成 0（看牌/猜花色/已明牌），0 分就不再算亏，AI 会当无害打出去。
    // r1 大乔(内)→郭嘉(主) 就是这样：态度 +4.00 却打出一张火攻，只看了张牌、一张没弃。
    // 对态度>0 的目标火攻收益恒为负（看牌不值一张牌），这里直接判死，后面的分支改不回来。
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && !linking && typeof card === "object" && card.name === "huogong" && player && target && target !== player) {
      let hgAtt = 0;
      try {
        hgAtt = get.attitude(player, target);
      } catch (e) {
        hgAtt = 0;
      }
      if (hgAtt > 0) {
        // 修98：内奸对主忠留着"火攻小打"的口子（不补最后一刀），其余态度>0 的照旧禁死
        let hgPoke98 = false;
        try {
          hgPoke98 = get.smartNeiPokeFire(player, target);
        } catch (e) {
          hgPoke98 = false;
        }
        if (hgPoke98) {
          get.smartBump("neiPoke");
          return 1.0;
        }
        get.smartBump("huogongAlly");
        return -100;
      }
    }
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && !linking && typeof card === "object" && player && target && target !== player) {
      const neiCards = ["sha", "juedou", "huogong", "jiedao", "qizha", "jinglei"];
      let neiKnownId = null;
      try {
        neiKnownId = get.smartKnowId(player, target);
      } catch (e) {
        neiKnownId = null;
      }
      if (neiKnownId === "nei" && neiCards.indexOf(card.name) >= 0) {
        const nc = get.smartCampOf(player);
        if (nc === "M" || nc === "F") {
          let foeAlive = 0;
          for (const p of game && game.players || []) {
            if (!p || p === player) continue;
            if (typeof p.isAlive === "function" && !p.isAlive()) continue;
            if (!get.smartIsFoe(player, p)) continue;
            const known = get.smartKnowId(player, p);
            const fc = known ? get.smartCampOf({ identity: known }) : nc === "M" ? "F" : "M";
            if (nc === "M" && fc === "F" || nc === "F" && fc === "M") foeAlive++;
          }
          let neiM = false, neiOpen = false;
          try {
            neiM = get.smartNeiMenace(target, nc, player);
          } catch (e) {
          }
          try {
            neiOpen = get.smartNeiFinishable(target);
          } catch (e) {
          }
          if (neiM || neiOpen) {
            get.smartBump(neiM ? "neiPass" : "neiOpen");
          } else if (nc === "M" && foeAlive >= 1 || nc === "F" && foeAlive >= 2) {
            get.smartBump("neiUse");
            return -12;
          }
        }
      }
    }
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && !linking && typeof card === "object" && player && (!player2 || player2 === player)) {
      const holdNames = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "jiedao", "qizha", "jinglei", "tiaoxin", "shunshou", "guohe", "lebu", "bingliang"];
      if (target && target !== player && holdNames.indexOf(card.name) >= 0) {
        let holdKnown = null;
        try {
          holdKnown = get.smartKnowId(player, target);
        } catch (e) {
          holdKnown = null;
        }
        if (!holdKnown) {
          let holdAtt = 0;
          try {
            holdAtt = cache.get.attitude(player, target);
          } catch (e) {
            holdAtt = 0;
          }
          // 修24：手牌已经超过上限（这回合必弃），再"留着"就是白扔，直接不缓手。
          // 修25：只在开局前 4 轮缓手；此后身份该明不明，继续攥着杀就是摆烂（本地长跑实测第 9~28 轮多次"有杀不出"）。
          // 修26：明显高收益的进攻（final>=2，多为打残血/打主公）不因"身份不明"压掉，否则反贼攥杀不出。
          // 修65：但"横竖要弃"也不能拿来做砍未明身份者的理由——
          // 孙尚香(内)手里有杀有借刀却一张没打（弃杀没打主，已经表忠），
          // 伊籍(忠) 4 张手牌上限 2 张，就因为她"杀起来最值"把雷杀拍上去了（r20261211-105532）。
          // 只对真正有过敌意的人开这个口子：打过我/顺拆过我/技能夺过我牌/立场明显偏低/已被共识锁定。
          let holdOver = false, holdFoe = false;
          try {
            holdOver = player.countCards("h") > player.hp;
          } catch (e) {
            holdOver = false;
          }
          if (holdOver) {
            try {
              holdFoe = !!(get.smartHitMe(player, target) || get.smartSoftHit(player, target) || get.smartDirHit(player, target));
              // 修67：-1.5 太死。修66 把兜底放松后，主忠对"有敌意证据的人"能给出 -1.6，
              // 但立场分要到 -1.5 才认敌，导致"身份未明缓手"从 24 次/轮涨到 80 次/轮。
              if (!holdFoe) holdFoe = (get.smartStance(target) || 0) <= -0.9;
              if (!holdFoe) holdFoe = get.smartNeiSuspect(player) === target;
              if (!holdFoe) holdFoe = get.smartNeiEvidence(target, player).score >= 2;
              // 修92：别人的出牌也算线索，别再只认「打过我」。
              // 主忠视角：这人打过主公（牌/技能/顺拆乐）就是明确敌人；
              // 反贼视角：这人真打过反贼（表忠记录）就是明确敌人。
              if (!holdFoe) {
                try {
                  const sv92 = get.smartSideOf(player);
                  const h92b = get.smartHurtMain(target) || { dmg: 0, ctrl: 0 };
                  holdFoe =
                    sv92 === "F"
                      ? (get.smartLoyalFight(target) || 0) > 0 || !!get.smartHitMyMate(player, target) || (get.smartHelpMain(target) || 0) >= 2
                      : sv92 === "M"
                        ? (get.smartDirMain(target) || 0) >= 1 || (h92b.dmg || 0) >= 1 || (get.smartAtkMain(target) || 0) >= 1 || !!get.smartSkillHitMain(target) || !!get.smartHitMyMate(player, target)
                        : false;
                } catch (e) {
                  holdFoe = false;
                }
              }
              // 修97d：正在实打实打我们这边（内奸打忠/打反）的不算"身份未明"，不许缓手
              if (!holdFoe) {
                try {
                  holdFoe = !!get.smartHitOurSide(player, target);
                } catch (e) {
                  holdFoe = false;
                }
              }
            } catch (e) {
              holdFoe = false;
            }
          }
          // 修100：内奸不吃"身份未明缓手"。内奸没有需要保护的同伙，用户口径是
          // 「内没有明确目标也能随便小打一下」；r0805 孙尚香(内) 第1轮攥着杀不打甘宁、
          // 最后弃牌阶段扔掉（摆烂 有杀不出/弃杀 +3 分），r0724 鲁肃(内) 第2轮同样空过——
          // 都是 final≈1.9 < 2 被这条"开局四轮缓手"压成 −6 造成的。
          let isNeiFree100 = false;
          try {
            isNeiFree100 = get.smartSideOf(player) === "N";
          } catch (e) {
            isNeiFree100 = false;
          }
          if (isNeiFree100) {
            get.smartBump("neiFree");
          } else if (holdAtt > -2.5 && holdOver && !holdFoe) {
            let holdKill = false;
            try {
              holdKill =
                get.smartSideOf(player) === "F" && get.smartFanSeesLoyal(target);
            } catch (e) {
              holdKill = false;
            }
            if (!holdKill) {
              get.smartBump("unknownHold");
              return -6;
            }
          }
          if (!isNeiFree100 && holdAtt > -2.5 && !holdOver && (game.roundNumber || 1) <= 4 && final < 2) {
            try {
              if (get.smartNeiEvidence(target, player).score >= 2) {
                get.smartBump("neiEvidence");
                holdKnown = "nei";
              }
            } catch (e) {
            }
            let holdFree = false;
            if ((card.name === "shunshou" || card.name === "guohe") && typeof get.smartFoeTakeTarget === "function") {
              try {
                holdFree = !get.smartFoeTakeTarget(player, cache);
              } catch (e) {
                holdFree = false;
              }
              if (player.identity === "zhu") holdFree = false;
            }
            if (!holdFree && holdKnown !== "nei") {
              get.smartBump("unknownHold");
              return -6;
            }
          }
        }
      }
    }
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && !linking && typeof card === "object" && player && (card.name === "wugu" || card.name === "taoyuan")) {
      const groupScore = get.smartGroupCardScore(card, player);
      if (groupScore <= -6) {
        get.smartBump("group");
        return -10;
      }
    }
    if (lib.smartAI !== false && target && !linking && typeof card === "object" && player && (!player2 || player2 === player)) {
      const trickAdd = get.smartTrickDrawBonus(player, card, target);
      if (trickAdd > 0) {
        get.smartBump("trickDraw");
        final += trickAdd;
      }
    }
    if (lib.smartAI !== false && !linking && card.name === "tao" && target === player && player && typeof player.hasSkill === "function" && player.hasSkill("rende") && player.hp > 1 && player.hp < player.maxHp && player.countCards("h") >= 3) {
      get.smartBump("rendeTao");
      final -= 4;
    }
    if (lib.smartAI !== false && target && !linking && typeof card === "object") {
      final += get.smartMemoryEffect(target, card, player2 || player);
    }
    if (lib.smartAI !== false && target && !linking && typeof card === "object") {
      const viewer = player2 || player;
      const att = cache.get.attitude(viewer, target);
      if (att <= 0 && (get.tag(card, "damage") || card.name === "juedou")) {
        const ki = get.smartKnownInfo(target);
        const guarded = ki.count && (ki.names.tao || ki.names.jiu);
        const open = ki.count >= 2 && ki.cover >= 0.6 && !ki.names.shan && !ki.names.sha;
        const mul = guarded ? 1.05 : open ? 1.5 : 1.35;
        if (target.hp <= 1) {
          final = final < 0 ? final * mul - 1 : final * mul + 1;
        } else if (target.hp === 2 && final < 0) {
          final *= guarded ? 1.05 : open ? 1.25 : 1.15;
        }
      }
    }
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && target && target !== player && typeof card === "object" && player && (!player2 || player2 === player)) {
      if (get.smartImmuneCard(card, player, target)) {
        get.smartBump("armor");
        return -30;
      }
    }
    if (lib.smartAI !== false && !linking && target && target !== player && typeof card === "object" && player && (!player2 || player2 === player)) {
      if (get.smartZhuqueSkip180(target, card, player, player2)) return 0;
      try {
        const viewer175 = player2 || player;
        let att175 = 0;
        try { att175 = cache.get.attitude(viewer175, target); } catch (e175a) { att175 = 0; }
        final = get.smartStanceScore175(viewer175, target, card, final, result2, att175);
      } catch (e175c) {
      }
    }
    if (lib.smartAI !== false && target && target !== player && player && (!player2 || player2 === player)) {
      final = get.smartHealEnemyFinal186(player, target, card, final);
    }
    return final;
  }
  cacheEffect(target, card, player, player2, isLink) {
    let cache = CacheContext.requireCacheContext();
    return cache.get.effect(target, card, player, player2, isLink);
  }
  /**
   * 计算牌或技能对目标的AI效果分值。
   *
   * 该分值会以`player`或`player2`的立场，把牌本身的收益、发动者和目标的技能修正、
   * 目标威胁度、血量、手牌数，以及自然伤害的连环传导收益合并为一个最终数值。
   * 数值越高，表示该行为对评估立场越有利；数值越低，表示越不利。
   *
   * @param { Player } [target] - 被作用的目标；无目标牌可省略
   * @param { string | Card | VCard | CardBaseUIData } [card] - 要评估的牌、虚拟牌、技能名或可被推断为当前事件牌的对象
   * @param { Player } [player] - 牌或技能的发动者；省略时取当前事件的玩家
   * @param { Player } [player2] - 评估立场；省略时以`player`立场评估
   * @param { boolean | Record<string, any> } [linking] - 是否正在计算连环传导，或传导计算时携带的上下文
   * @returns { number } 综合态度、技能和状态修正后的AI效果分值
   */
  // 修164（用户口径）：不按牌名/身份标签写死，改用角色概率 × 置信度算“未定目标”的期望态度。
  // 已定性/已公开目标保持原态度不变；未定目标置信度最多 0.5，伤害类原始收益即使被藤甲翻倍，
  // 期望贡献仍低于已确认敌人（±8），所以自然优先打敌人而不是带藤甲的未定目标。
  smartExpectedTargetAtt163(viewer, target, fallbackAtt, card) {
    // 修195（用户口径）：身份引擎未定的目标按中性处理，信念引擎后验不再参与期望态度/出牌估值。
    // 身份引擎已定性的目标本来就会由 smartIdAnchor 直接给正负锚点，这里不再二次放大或缩小。
    return fallbackAtt;
  }
  smartExpectedTargetAtt163Legacy195(viewer, target, fallbackAtt, card) {
    if (lib.smartAI === false || !viewer || !target || target === viewer) return fallbackAtt;
    if (!game || !game.zhu || target === game.zhu) return fallbackAtt;
    // 修194d（用户口径）：青囊/结姻/桃是治疗辅助牌，目标本来就是正态度软友军时直接沿用原态度，
    // 不再套“未定目标期望态度”缩放，否则反贼华佗对 2.5 态度受伤队友的收益会被压成 0，直接不放青囊。
    let nm163 = "";
    if (typeof card === "string") nm163 = card;
    else if (card && typeof card === "object") nm163 = card.name || card.key || "";
    if (nm163 === "qingnang" || nm163 === "jieyin" || nm163 === "tao") return fallbackAtt;
    const side = get.smartSideOf(viewer);
    if (side !== "M" && side !== "F") return fallbackAtt;
    try {
      if (get.smartKnowId(viewer, target)) return fallbackAtt;
      const eng = get.smartIdEngine();
      const kk = get.smartIdKey(target);
      if (eng && eng.neiSuspects && eng.neiSuspects.indexOf(kk) >= 0) return fallbackAtt;
    } catch (e) {
      return fallbackAtt;
    }
    let pr = null;
    try {
      pr = get.smartRoleProbs(viewer, target);
    } catch (e) {
      pr = null;
    }
    if (!pr) return fallbackAtt;
    const pf = pr.fan || 0, pz = pr.zhong || 0, pn = pr.nei || 0, pm = pr.zhu || 0;
    if (pm > 0.5) return fallbackAtt;
    const wF = side === "M" ? -8 : 4.5;
    const wZ = side === "M" ? 4.5 : -8;
    const wN = -3.2;
    const raw = pf * wF + pz * wZ + pn * wN;
    const pEnemy = side === "M" ? pf : pz;
    const conf = Math.min(0.5, pEnemy - Math.max(0, 1 - pEnemy));
    if (conf <= 0) return 0;
    try { get.smartBump("expAtt163"); } catch (e) {
    }
    return raw * conf;
  }
  // 修186：结姻自带自身回血 result1（4×10=40），只把负态度目标的 result2 清零后，
  // 敌人目标仍能拿满 40 分，压过被“自己1血先顾自己”扣过分的队友。
  // 这里在所有加减分算完后对结姻/青囊的最终目标分统一收口：负态度目标（以及内奸给主公回血）
  // 压成负值，保证低于队友和未定者；青囊未定目标可能是 0 分，所以压到 -1 而不是 0，避免同分抽到敌人。
  smartHealEnemyFinal186(player, target, card, final) {
    if (lib.smartAI === false || !player || !target || target === player) return final;
    if (typeof final !== "number" || !isFinite(final)) return final;
    let nm = "";
    if (typeof card === "string") nm = card;
    else if (card && typeof card === "object") nm = card.name || card.key || "";
    if (nm !== "jieyin" && nm !== "qingnang") return final;
    let att = 0;
    try {
      att = get.attitude(player, target);
    } catch (e186a) {
      att = 0;
    }
    const bad186 = att < 0 || player.identity === "nei" && target.identity === "zhu";
    if (!bad186) return final;
    if (final > -1) final = -1;
    try {
      get.smartBump("healEnemy186");
    } catch (e186b) {
    }
    return final;
  }
  // 修175（用户口径）：立场档位进最终收益——杀敌人 > 杀未定 > 杀同伙。
  // 不重写原版 result/result2 与技能、血量、手牌、距离、连锁、集火等算法；只在所有收益都算完后，
  // 对定向害牌（杀/决斗/火攻/挑衅/顺拆乐兵等）做档位隔离：档位分 + 封顶 ±3 的战术分。
  // 各档区间严格不重叠（18±3 / 11±3 / 4±3 / -11±3 / -18±3），所以任何战术加成都不能把
  // 未定或同伙抬到敌人之上；档位内部仍按原 final 的 tanh 单调排序，保留原版收益判断。
  smartStanceScore175(viewer, target, card, final, result2, att) {
    if (get._smartRawEffect180 === true) return final;
    try {
      get.smartInitZhuque180();
    } catch (e180init) {
    }
    if (lib.smartAI === false || !viewer || !target || target === viewer) return final;
    if (!game || !game.zhu) return final;
    if (typeof final !== "number" || !isFinite(final)) return final;
    let nm = "";
    if (typeof card === "string") nm = card;
    else if (card && typeof card === "object") nm = card.name || "";
    const list175 = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "qizha", "jinglei", "tiaoxin", "guohe", "shunshou", "lebu", "bingliang"];
    if (list175.indexOf(nm) < 0) return final;
    // 原版判定这张牌对目标本来没有效果（免疫/无效等）就保持原值，不硬抬成正分。
    if (typeof result2 !== "number" || Math.abs(result2) < 1e-9) return final;
    // 拆/顺判定区（乐/兵/闪电）或顺白银狮子是帮忙解控，保留原版与 152e 的结果，不按害牌压。
    if (nm === "guohe" || nm === "shunshou") {
      let help175 = false;
      try {
        if (typeof target.getCards === "function") {
          const jn175 = (target.getCards("j") || []).map((c) => c && c.name);
          help175 = jn175.indexOf("lebu") >= 0 || jn175.indexOf("bingliang") >= 0 || jn175.indexOf("shandian") >= 0;
        }
        if (!help175 && nm === "shunshou" && typeof get.smartLionGift === "function") {
          help175 = get.smartLionGift(viewer, target) > 0;
        }
      } catch (e175h) {
        help175 = false;
      }
      if (help175) return final;
    }
    const a175 = typeof att === "number" && isFinite(att) ? att : 0;
    let base175 = 4; // 未定：中等正收益（没有明确敌人时可试探/出手）
    if (a175 <= -5) base175 = 18; // 硬敌
    else if (a175 <= -0.5) base175 = 11; // 软敌
    else if (a175 < 0.5) base175 = 4; // 未定
    else if (a175 < 2.5) base175 = -11; // 软同伙
    else base175 = -18; // 硬同伙
    const tac175 = 3 * Math.tanh(final / 12);
    const out175 = Math.round((base175 + tac175) * 100) / 100;
    try { get.smartBump("stanceRank175"); } catch (e175b) {
    }
    return out175;
  }
  // 修199（用户口径）：刚烈 AI 不应“先扣血再照样弃两张牌”。原版 chooseToDiscard 的 AI 只看单卡价值，
  // 没算掉1血后手牌上限-1、弃牌阶段还要溢出弃牌；一旦受伤后必然溢出（或1血再受伤会濒死），直接优先弃两张。
  smartInitGanglie199() {
    try {
      if (get._smartPatchGanglie199) return;
      if (typeof lib === "undefined" || !lib || !lib.skill) return;
      const sk199 = lib.skill.ganglie;
      if (!sk199 || typeof sk199.content !== "function" || sk199.content._smartGanglie199) {
        get._smartPatchGanglie199 = true;
        return;
      }
      const wrapped199 = async function(event, trigger, player) {
        const source199 = trigger && trigger.source;
        let res199 = await player.judge({
          judge(card) {
            if (get.suit(card) === "heart") return -2;
            return 2;
          },
          judge2(result2) {
            return result2.bool;
          }
        }).forResult();
        if (!res199 || !res199.bool || !source199 || !source199.isIn()) return;
        if (source199.countDiscardableCards(source199, "h") < 2) {
          await source199.damage();
          return;
        }
        let forceDiscard199 = false;
        try {
          const handN199 = source199.countCards("h");
          const hp199 = source199.hp || 0;
          const hpAfter199 = Math.max(0, hp199 - 1);
          const aiCtrl199 = !!(source199.isUnderControl && source199.isUnderControl());
          // 掉血后手牌上限降为 hp-1：手牌超上限就会在弃牌阶段照样弃牌，此时弃2张严格更划算；1血时也不能硬吃伤害。
          if (aiCtrl199 && (handN199 > hpAfter199 || hp199 <= 1)) forceDiscard199 = true;
        } catch (e199g) {
          forceDiscard199 = false;
        }
        if (forceDiscard199) {
          const pick199 = await source199.chooseToDiscard({
            prompt: `弃置两张手牌，否则${get.translation(player)}对你造成1点伤害`,
            selectCard: 2,
            ai(card) {
              // 全部给正分保证必选两张；仍按 unuseful 排序，优先丢最不重要的牌，不会为了保桃而硬吃伤害。
              return 60 + get.unuseful(card);
            }
          }).forResult();
          if (pick199 && pick199.bool) return;
          await source199.damage();
          return;
        }
        res199 = await source199.chooseToDiscard({
          prompt: `弃置两张手牌，否则${get.translation(player)}对你造成1点伤害`,
          selectCard: 2,
          ai(card) {
            if (card.name === "tao") return -10;
            if (card.name === "jiu" && get.player().hp === 1) return -10;
            return get.unuseful(card) + 2.5 * (5 - (get.owner(card)?.hp ?? 0));
          }
        }).forResult();
        if (!res199 || !res199.bool) {
          await source199.damage();
        }
      };
      wrapped199._smartGanglie199 = true;
      wrapped199._smartOrig199 = sk199.content;
      sk199.content = wrapped199;
      get._smartPatchGanglie199 = true;
    } catch (e199p) {
    }
  }
  // 修194a（用户口径）：黄天给闪记帮主证据。原版 prepare 用 targets[0].logSkill("huangtian")，
  // 日志行动者记成主公张角，smartZhuSkillLine 误以为主公自己发动；这里幂等包装黄天系技能 content，
  // 按实际给牌者直接记 smartRecordZhuSkillHelp，不改原版 character/shenhua.js。
  smartInitHuangtian194() {
    try {
      if (get._smartPatchHuangtian194) return;
      if (typeof lib === "undefined" || !lib || !lib.skill) return;
      let patched194 = false;
      for (const k194 in lib.skill) {
        if (!/huangtian/i.test(k194) || k194 === "huangtian3") continue;
        const sk194 = lib.skill[k194];
        if (!sk194 || typeof sk194.content !== "function" || sk194.content._smartHelp194) continue;
        const orig194 = sk194.content;
        const wrapped194 = async function(event, trigger, player) {
          const ret194 = await orig194.apply(this, arguments);
          try {
            if (player && game && game.zhu && event && player !== game.zhu) {
              const tgts194 = event.target ? [event.target] : (event.targets ? Array.from(event.targets) : []);
              for (const t194 of tgts194) {
                if (t194 && t194 === game.zhu) {
                  get.smartRecordZhuSkillHelp(player, "黄天", 1);
                  break;
                }
              }
            }
          } catch (x194h) {
          }
          return ret194;
        };
        wrapped194._smartHelp194 = true;
        wrapped194._smartOrigContent194 = orig194;
        sk194.content = wrapped194;
        patched194 = true;
      }
      if (patched194) get._smartPatchHuangtian194 = true;
    } catch (e194p) {
    }
  }
  // 修193a（用户口径）：节命给牌直接记一条友好行为（help），不补 lose/gain 配对。
  // 只改运行时的 lib.skill.jieming.content 包装，不改原版 character/shenhua.js；给牌后按实际手牌增长确认真的摸到牌。
  smartInitJieming193() {
    try {
      if (get._smartPatchJieming193) return;
      if (typeof lib === "undefined" || !lib || !lib.skill) return;
      const jm193 = lib.skill.jieming;
      if (!jm193 || typeof jm193.content !== "function") return;
      if (jm193.content._smartHelp193) {
        get._smartPatchJieming193 = true;
        return;
      }
      const orig193 = jm193.content;
      const wrapped193 = async function (event, trigger, player) {
        const targets193 = event && event.targets ? Array.from(event.targets) : [];
        const before193 = targets193.map((t193) => {
          try {
            return t193 && typeof t193.countCards === "function" ? t193.countCards("h") : 0;
          } catch (e) {
            return 0;
          }
        });
        const ret193 = await orig193.call(this, event, trigger, player);
        try {
          for (let i193 = 0; i193 < targets193.length; i193++) {
            const t193 = targets193[i193];
            if (!t193 || t193 === player) continue;
            let after193 = 0;
            try {
              after193 = typeof t193.countCards === "function" ? t193.countCards("h") : 0;
            } catch (e2) {
              after193 = 0;
            }
            if (after193 > before193[i193]) get.smartRecordJiemingHelp193(player, t193);
          }
        } catch (x193r) {
        }
        return ret193;
      };
      wrapped193._smartHelp193 = true;
      wrapped193._smartOrigContent193 = orig193;
      jm193.content = wrapped193;
      get._smartPatchJieming193 = true;
    } catch (e193p) {
    }
  }
  smartRecordJiemingHelp193(player, target) {
    try {
      if (!game || !player || !target || player === target) return;
      const a193 = get.smartIdKey(player);
      const t193 = get.smartIdKey(target);
      if (!a193 || !t193 || a193 === t193) return;
      const h193 = ((typeof _status !== "undefined" && _status.globalHistory) || []).length;
      const arr193 = game._smartJiemingHelp193 || (game._smartJiemingHelp193 = []);
      let same193 = 0;
      for (let i193 = 0; i193 < arr193.length; i193++) {
        if (arr193[i193] && arr193[i193].h === h193) same193++;
      }
      const ord193 = Math.max(0, h193 - 1) * 1000 + 900 + Math.min(same193 + 1, 40) * 0.01;
      arr193.push({ a: a193, t: t193, k: "help", h: h193, ord: ord193 });
      if (arr193.length > 500) arr193.shift();
      // 修217阶段4：节命给牌帮助同步入账。
      try {
        get.smartLedgerEntry({
          round: game.roundNumber || 0,
          actor: a193,
          target: t193,
          kind: "jiemingHelp",
          snap: { h: h193, ord: ord193 },
        });
      } catch (x217m3) { }
      try {
        get.smartBump("jiemingHelp193");
      } catch (x193b) {
      }
    } catch (e193) {
    }
  }
  // 4.0.9（用户口径）：【溃诛】令主忠摸牌按实际摸到牌的受益者记 help。
  // 与节命同一口径：只记帮助行为，方向由身份状态机按受益者当时公开/推定身份给出（主忠→pro，已定反→anti，未定不记）。
  smartRecordKuizhuHelp409(player, target) {
    try {
      if (!game || !player || !target || player === target) return;
      const a409 = get.smartIdKey(player);
      const t409 = get.smartIdKey(target);
      if (!a409 || !t409 || a409 === t409) return;
      const r409 = game.roundNumber || 0;
      const h409 = ((typeof _status !== "undefined" && _status.globalHistory) || []).length;
      const sig409 = a409 + "|" + t409 + "|" + r409 + "|" + h409;
      const keys409 = game._smartKuizhuKeys409 || (game._smartKuizhuKeys409 = {});
      if (keys409[sig409]) return;
      keys409[sig409] = 1;
      const arr409 = game._smartKuizhuHelp409 || (game._smartKuizhuHelp409 = []);
      let same409 = 0;
      for (let i409 = 0; i409 < arr409.length; i409++) {
        if (arr409[i409] && arr409[i409].h === h409) same409++;
      }
      // 溃诛在弃牌阶段结束后结算：ord 放在 950 之后，仍属于同一回合。
      const ord409 = Math.max(0, h409 - 1) * 1000 + 960 + Math.min(same409 + 1, 30) * 0.01;
      arr409.push({ a: a409, t: t409, k: "help", h: h409, r: r409, ord: ord409 });
      if (arr409.length > 300) arr409.splice(0, 80);
      try {
        get.smartLedgerEntry({
          round: r409,
          actor: a409,
          target: t409,
          kind: "kuizhuHelp",
          snap: { h: h409, ord: ord409 },
        });
      } catch (x217kz) { }
      try { get.smartBump("kuizhuHelp409"); } catch (x409b) { }
    } catch (e409) { }
  }
  // 修180：朱雀羽扇的 check 自己用两次 get.effect 比"火杀收益 - 普杀收益"。
  // 修175 的档位分+tanh+两位小数会把这两次估值压成同分（尤其残血+藤甲饱和时 eff=0 不发动），
  // 所以技能内部做方案比较时必须走原始 final；只在 skill.check 外层包一层开关，不改 extra.js。
  smartInitZhuque180() {
    try {
      if (get._smartPatchZhuque180) return;
      if (typeof lib === "undefined" || !lib || !lib.skill) return;
      const zs180 = lib.skill.zhuque_skill;
      if (!zs180 || typeof zs180.check !== "function") return;
      if (zs180.check._smartRawCheck180) {
        get._smartPatchZhuque180 = true;
        return;
      }
      const orig180 = zs180.check;
      const wrapped180 = function (event, player) {
        const prevRaw180 = get._smartRawEffect180;
        get._smartRawEffect180 = true;
        try {
          return orig180.call(this, event, player);
        } finally {
          get._smartRawEffect180 = prevRaw180;
        }
      };
      wrapped180._smartRawCheck180 = true;
      wrapped180._smartOrigCheck180 = orig180;
      zs180.check = wrapped180;
      get._smartPatchZhuque180 = true;
    } catch (e180p) {
    }
  }
  smartTargetHasTengjia180(target) {
    try {
      if (!target) return false;
      if (typeof target.hasSkill === "function") {
        if (target.hasSkill("tengjia3") || target.hasSkill("tengjia1") || target.hasSkill("tengjia2")) return true;
      }
      if (typeof target.getEquip === "function") {
        if (target.getEquip("tengjia")) return true;
      }
    } catch (e180t) {
    }
    return false;
  }
  smartHasZhuque180(player) {
    try {
      if (!player) return false;
      if (typeof player.hasSkill === "function" && (player.hasSkill("zhuque_skill") || player.hasSkill("zhuque_skill2"))) return true;
      if (typeof player.getEquip === "function" && player.getEquip("zhuque")) return true;
    } catch (e180z) {
    }
    return false;
  }
  // 修193c：普通杀打藤甲、攻击者有朱雀羽扇时，出牌估值直接复制成火属性同牌再走完整估价。
  // 这样会绕过修184免疫归零与修180的原始互比（互比仍在 zhuque_skill.check 内保留），
  // 修复黄月英刚装备朱雀羽扇仍把普通杀对藤甲主公估成 0 而弃杀的问题。
  smartZhuqueFireCopy193(target, card, player, player2) {
    try {
      if (lib.smartAI === false) return null;
      if (get._smartRawEffect180 === true || get._smartZhuqueEval180 === true || get._smartZhuqueFire193 === true) return null;
      if (!target || !player || target === player) return null;
      if (player2 && player2 !== player) return null;
      if (!card || typeof card !== "object" || card.name !== "sha") return null;
      if (game.hasNature(card)) return null;
      if (!get.smartTargetHasTengjia180(target)) return null;
      if (!get.smartHasZhuque180(player)) return null;
      const fireCard193 = new lib.element.VCard(card);
      fireCard193.name = "sha";
      fireCard193.nature = "fire";
      return fireCard193;
    } catch (e193zc) {
      return null;
    }
  }
  // 普通杀打藤甲、攻击者又有朱雀羽扇：若原始收益比较里火杀并不比普杀赚，
  // zhuque_skill.check 到 useCard1 时会拒绝改属性，这张普杀就会被藤甲取消。
  // 那么在出牌估值阶段直接按 0 分处理，避免"出牌时按会变火杀给正分、触发时又放弃"的空砍。
  smartZhuqueSkip180(target, card, player, player2) {
    try {
      if (get._smartZhuqueEval180 === true) return false;
      if (lib.smartAI === false || !target || !player || target === player) return false;
      if (!card || typeof card !== "object" || card.name !== "sha") return false;
      if (game.hasNature(card)) return false;
      if (!get.smartTargetHasTengjia180(target)) return false;
      if (!get.smartHasZhuque180(player)) return false;
      if (player2 && player2 !== player) return false;
      const prevRaw180 = get._smartRawEffect180;
      const prevGuard180 = get._smartZhuqueEval180;
      const prevCtx180 = CacheContext.getCacheContext();
      const oldNature180 = card.nature;
      let normalRaw180 = null;
      let fireRaw180 = null;
      try {
        get._smartRawEffect180 = true;
        get._smartZhuqueEval180 = true;
        CacheContext.setCacheContext(new CacheContext());
        normalRaw180 = get.effect(target, card, player, player2);
        card.nature = "fire";
        fireRaw180 = get.effect(target, card, player, player2);
      } catch (e180e) {
        normalRaw180 = null;
        fireRaw180 = null;
      } finally {
        try {
          if (oldNature180 === void 0) delete card.nature;
          else card.nature = oldNature180;
        } catch (e180n) {
        }
        CacheContext.setCacheContext(prevCtx180);
        get._smartRawEffect180 = prevRaw180;
        get._smartZhuqueEval180 = prevGuard180;
      }
      if (typeof normalRaw180 !== "number" || typeof fireRaw180 !== "number" || !isFinite(normalRaw180) || !isFinite(fireRaw180)) return false;
      if (fireRaw180 <= normalRaw180) {
        try {
          get.smartBump("zhuqueSkip180");
        } catch (e180b) {
        }
        return true;
      }
    } catch (e180s) {
    }
    return false;
  }
  effect(target, card, player, player2, linking) {
    const cache = CacheContext.requireCacheContext();
    try {
      get.smartInitZhuque180();
    } catch (e180i) {
    }
    const event = _status.event;
    let eventskill = null;
    if (player === void 0) {
      player = _status.event.player;
    }
    if (card && typeof card === "object" && "name" in card) {
      card = get.autoViewAs(card);
    }
    if (typeof card !== "string" && (typeof card !== "object" || !card.name)) {
      const skillinfo = get.info(event.skill);
      if (event.skill && skillinfo.viewAs === void 0) {
        card = _status.event.skill;
      } else {
        card = get.card();
        if (skillinfo && skillinfo.viewAs && card.name === skillinfo.viewAs.name) {
          eventskill = event.skill;
        }
      }
    }
    // 修193c：普通杀+朱雀羽扇打藤甲，按火杀同一张牌完整估价（不改原版 card/extra.js）。
    try {
      const fireCard193e = get.smartZhuqueFireCopy193(target, card, player, player2);
      if (fireCard193e) {
        const prevFire193e = get._smartZhuqueFire193;
        get._smartZhuqueFire193 = true;
        try {
          return get.effect(target, fireCard193e, player, player2, linking);
        } finally {
          get._smartZhuqueFire193 = prevFire193e;
        }
      }
    } catch (e193ee) {
    }
    const result = get.result(card, eventskill);
    let result1 = result.player;
    let result2 = result.target;
    if (typeof result1 === "function") {
      result1 = result1(player, target, card, linking);
    }
    if (typeof result2 === "function") {
      result2 = result2(player, target, card, linking);
    }
    if (typeof result1 !== "number") {
      result1 = 0;
    }
    if (typeof result2 !== "number") {
      result2 = 0;
    }
    let temp1;
    let temp2;
    let temp3;
    let temp01 = 0;
    let temp02 = 0;
    let threaten = 1;
    const skills1 = player.getSkills().concat(lib.skill.global);
    game.expandSkills(skills1);
    let zerotarget = false;
    let zeroplayer = false;
    for (const skill of skills1) {
      const info = get.info(skill);
      if (!info) {
        throw new Error(`${skill}不存在的技能`);
      }
      temp1 = info.ai;
      if (temp1 && typeof temp1.effect === "object" && typeof temp1.effect.player === "function") {
        temp1 = temp1.effect.player(card, player, target, result1, linking);
      } else {
        temp1 = void 0;
      }
      if (typeof temp1 === "object") {
        if (temp1.length === 2 || temp1.length === 4) {
          result1 *= temp1[0];
          temp01 += temp1[1];
        }
        if (temp1.length === 4) {
          result2 *= temp1[2];
          temp02 += temp1[3];
        }
      } else if (typeof temp1 === "number") {
        result1 *= temp1;
      } else if (temp1 === "zeroplayer") {
        zeroplayer = true;
      } else if (temp1 === "zerotarget") {
        zerotarget = true;
      } else if (temp1 === "zeroplayertarget") {
        zeroplayer = true;
        zerotarget = true;
      }
    }
    if (target) {
      const skills2 = target.getSkills().concat(lib.skill.global);
      game.expandSkills(skills2);
      for (const skill of skills2) {
        const info = get.info(skill);
        if (!info) {
          throw new Error(`${skill}不存在的技能`);
        }
        temp2 = info.ai;
        if (!temp2) {
          continue;
        }
        if (temp2.threaten) {
          temp3 = cache.delegate(temp2).threaten;
        } else {
          temp3 = void 0;
        }
        if (typeof temp2.effect === "object" && typeof temp2.effect.target === "function") {
          if (!player.hasSkillTag("ignoreSkill", true, {
            card,
            target,
            skill,
            isLink: linking
          })) {
            temp2 = cache.delegate(temp2.effect).target(card, player, target, result2, linking);
          } else {
            temp2 = void 0;
          }
        } else {
          temp2 = void 0;
        }
        if (typeof temp2 === "object") {
          if (temp2.length === 2 || temp2.length === 4) {
            result2 *= temp2[0];
            temp02 += temp2[1];
          }
          if (temp2.length === 4) {
            result1 *= temp2[2];
            temp01 += temp2[3];
          }
        } else if (typeof temp2 === "number") {
          result2 *= temp2;
        } else if (temp2 === "zeroplayer") {
          zeroplayer = true;
        } else if (temp2 === "zerotarget") {
          zerotarget = true;
        } else if (temp2 === "zeroplayertarget") {
          zeroplayer = true;
          zerotarget = true;
        }
        if (typeof temp3 === "function" && temp3(player, target) !== void 0) {
          threaten *= temp3(player, target);
        } else if (typeof temp3 === "object") {
          if (typeof temp3.target === "number") {
            threaten *= temp3;
          } else if (typeof temp3.target === "function" && temp3(player, target) !== void 0) {
            threaten *= temp3(player, target);
          }
        } else if (typeof temp3 === "number") {
          threaten *= temp3;
        }
      }
      result2 += temp02;
      result1 += temp01;
      if (typeof card === "object" && !result.ignoreStatus) {
        if (cache.get.attitude(player, target) < 0) {
          result2 *= Math.sqrt(threaten);
        } else {
          result2 *= Math.sqrt(Math.sqrt(threaten));
        }
        if (target.hp === 1) {
          result2 *= 3;
        }
        if (target.hp === 2) {
          result2 *= 1.8;
        }
        const targetCountCards = target.countCards("h");
        if (targetCountCards === 0) {
          if (get.tag(card, "respondSha") || get.tag(card, "respondShan")) {
            result2 *= 2.1;
          } else {
            result2 *= 1.5;
          }
        }
        if (targetCountCards === 1) {
          result2 *= 1.3;
        } else if (targetCountCards === 2) {
          result2 *= 1.1;
        } else if (targetCountCards > 3) {
          result2 *= 0.5;
        }
        if (target.hp === 4) {
          result2 *= 0.9;
        } else if (target.hp === 5) {
          result2 *= 0.8;
        } else if (target.hp > 5) {
          result2 *= 0.6;
        }
      }
    } else {
      result2 += temp02;
      result1 += temp01;
      if (typeof card === "object" && !get.info(card)?.notarget) {
        console.warn("计算get.effect(", target, card, player, player2, linking, ")时缺少target参数");
      }
    }
    if (zeroplayer) {
      result1 = 0;
    }
    if (zerotarget) {
      result2 = 0;
    }
    let final = 0;
    if (player2) {
      let tAtt163 = target ? cache.get.attitude(player2, target) : 0;
      if (target) tAtt163 = get.smartExpectedTargetAtt163(player2, target, tAtt163, card);
      final = result1 * cache.get.attitude(player2, player) + (target ? result2 * tAtt163 : 0);
    } else {
      let tAtt163 = target ? cache.get.attitude(player, target) : 0;
      if (target) tAtt163 = get.smartExpectedTargetAtt163(player, target, tAtt163, card);
      final = result1 * cache.get.attitude(player, player) + (target ? result2 * tAtt163 : 0);
    }
    // 修184：目标侧已被技能/防具完全免疫（zerotarget）且出牌方无额外收益时，最终估值必须保持 0；
    // 后面跳过集火/残血/记忆等加分，避免免疫牌被重新抬成正分（候选估值日志保留记录，显示 v=0）。
    const immuneZero184 = zerotarget && Math.abs(result1) < 1e-9;
    if (immuneZero184) {
      final = 0;
    }
    if (!linking && target && !zerotarget && get.tag(card, "natureDamage")) {
      const info = get.info(card);
      if (!info || !info.ai || !info.ai.canLink) {
        if (target.isLinked()) {
          game.players.forEach((current) => {
            if (current !== target && current.isLinked()) {
              final += cache.get.effect(current, card, player, player2, { source: target });
            }
          });
        }
      } else {
        let canLink = info.ai.canLink(player, target, card);
        if (canLink) {
          if (typeof canLink !== "object") {
            canLink = {};
          }
          canLink.source = target;
          game.players.forEach((current) => {
            if (current !== target && current.isLinked()) {
              final += cache.get.effect(current, card, player, player2, canLink);
            }
          });
        }
      }
    }
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && target && !linking && typeof card === "object" && player && (!player2 || player2 === player)) {
      if (target !== player) {
        const guardName = card.name;
        const guardMainA = player.identity === "zhu" || player.identity === "zhong" || player.identity === "mingzhong";
        let guardIdB = null;
        try {
          guardIdB = get.smartKnowId(player, target);
        } catch (e) {
          guardIdB = null;
        }
        const guardMainB = guardIdB === "zhu" || guardIdB === "zhong" || guardIdB === "mingzhong";
        const guardSame = guardMainA && guardMainB || player.identity === "fan" && guardIdB === "fan";
        if (guardSame) {
          if (get.smartZhuDamageNames().indexOf(guardName) >= 0) {
            if (get.smartZhuAoeNames().indexOf(guardName) >= 0) return -60;
            return guardIdB === "zhu" ? -15 : -10;
          }
          if (guardName === "shunshou" || guardName === "guohe" || guardName === "lebu" || guardName === "bingliang") {
            let guardHelp = false;
            let guardLightning = false;
            if ((guardName === "guohe" || guardName === "shunshou") && typeof target.getCards === "function") {
              try {
                const guardJNames = (target.getCards("j") || []).map((c) => c && c.name);
                guardHelp = guardJNames.some((n) => n === "lebu" || n === "bingliang");
                guardLightning = !guardHelp && guardJNames.indexOf("shandian") >= 0;
              } catch (e) {
                guardHelp = false;
                guardLightning = false;
              }
            }
            if (guardLightning) return -12;
            if (!guardHelp) return -10;
          }
        } else if (player.identity === "zhu" || player.identity === "zhong" || player.identity === "mingzhong" || player.identity === "fan") {
          // 修100：拆/顺"不是自己人"头上的乐/兵/闪电＝替对手解控。
          // r0735 实测：诸葛亮(忠) 给张辽(反) 贴了乐，主公黄忠第2轮一张过河拆桥把乐拆了，
          // 等于主公亲手放反贼出牌。以前只判"拆队友头上的乐＝帮忙"，非队友这条完全没拦。
          if ((guardName === "guohe" || guardName === "shunshou") && typeof target.getCards === "function") {
            let foeJ100 = false;
            try {
              const jn100 = (target.getCards("j") || []).map((c) => c && c.name);
              foeJ100 = jn100.some((n) => n === "lebu" || n === "bingliang" || n === "shandian" || n === "fulei");
            } catch (e) {
              foeJ100 = false;
            }
            if (foeJ100 && !get.smartIsMate(player, target)) {
              get.smartBump("delayUnhelp");
              return -12;
            }
          }
        }
      }
    }
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && !linking && typeof card === "object" && player && (!player2 || player2 === player)) {
      if ((!target || target === player) && (card.name === "nanman" || card.name === "wanjian" || card.name === "luanwu")) {
        const aoeMainSelf = player.identity === "zhu" || player.identity === "zhong" || player.identity === "mingzhong";
        let aoeZhuSafe = false;
        try {
          aoeZhuSafe = !!(game && game.zhu && get.smartImmuneCard(card, player, game.zhu));
        } catch (e) {
          aoeZhuSafe = false;
        }
        if (aoeMainSelf && !aoeZhuSafe && game && game.zhu && game.zhu.isAlive && game.zhu.isAlive()) return -8;
      }
    }
    // 修79：火攻对"自己人"一律硬闸。火攻的 result.target 是常数 -1.15，本该被态度放大成负分；
    // 但只要前面任何一条分支把它改写成 0（看牌/猜花色/已明牌），0 分就不再算亏，AI 会当无害打出去。
    // r1 大乔(内)→郭嘉(主) 就是这样：态度 +4.00 却打出一张火攻，只看了张牌、一张没弃。
    // 对态度>0 的目标火攻收益恒为负（看牌不值一张牌），这里直接判死，后面的分支改不回来。
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && !linking && typeof card === "object" && card.name === "huogong" && player && target && target !== player) {
      let hgAtt = 0;
      try {
        hgAtt = get.attitude(player, target);
      } catch (e) {
        hgAtt = 0;
      }
      if (hgAtt > 0) {
        // 修98：内奸对主忠留着"火攻小打"的口子（不补最后一刀），其余态度>0 的照旧禁死
        let hgPoke98 = false;
        try {
          hgPoke98 = get.smartNeiPokeFire(player, target);
        } catch (e) {
          hgPoke98 = false;
        }
        if (hgPoke98) {
          get.smartBump("neiPoke");
          return 1.0;
        }
        get.smartBump("huogongAlly");
        return -100;
      }
    }
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && !linking && typeof card === "object" && player && target && target !== player) {
      const neiCards = ["sha", "juedou", "huogong", "jiedao", "qizha", "jinglei"];
      let neiKnownId = null;
      try {
        neiKnownId = get.smartKnowId(player, target);
      } catch (e) {
        neiKnownId = null;
      }
      if (neiKnownId === "nei" && neiCards.indexOf(card.name) >= 0) {
        const nc = get.smartCampOf(player);
        if (nc === "M" || nc === "F") {
          let foeAlive = 0;
          for (const p of game && game.players || []) {
            if (!p || p === player) continue;
            if (typeof p.isAlive === "function" && !p.isAlive()) continue;
            if (!get.smartIsFoe(player, p)) continue;
            const known = get.smartKnowId(player, p);
            const fc = known ? get.smartCampOf({ identity: known }) : nc === "M" ? "F" : "M";
            if (nc === "M" && fc === "F" || nc === "F" && fc === "M") foeAlive++;
          }
          let neiM = false, neiOpen = false;
          try {
            neiM = get.smartNeiMenace(target, nc, player);
          } catch (e) {
          }
          try {
            neiOpen = get.smartNeiFinishable(target);
          } catch (e) {
          }
          if (neiM || neiOpen) {
            get.smartBump(neiM ? "neiPass" : "neiOpen");
          } else if (nc === "M" && foeAlive >= 1 || nc === "F" && foeAlive >= 2) {
            get.smartBump("neiUse");
            return -12;
          }
        }
      }
    }
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && !linking && typeof card === "object" && player && (!player2 || player2 === player)) {
      const holdNames2 = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "jiedao", "qizha", "jinglei", "tiaoxin", "shunshou", "guohe", "lebu", "bingliang"];
      if (target && target !== player && holdNames2.indexOf(card.name) >= 0) {
        let holdKnown2 = null;
        try {
          holdKnown2 = get.smartKnowId(player, target);
        } catch (e) {
          holdKnown2 = null;
        }
        if (!holdKnown2) {
          let holdAtt2 = 0;
          try {
            holdAtt2 = cache.get.attitude(player, target);
          } catch (e) {
            holdAtt2 = 0;
          }
          // 修26：明显高收益的进攻（final>=2）不因"身份不明"压掉。
          // 修100：内奸不缓手（同上，内没有同伙要护，允许小打）。
          let isNeiFree100b = false;
          try {
            isNeiFree100b = get.smartSideOf(player) === "N";
          } catch (e) {
            isNeiFree100b = false;
          }
          if (!isNeiFree100b && holdAtt2 > -0.5 && player.countCards("h") <= player.hp && (game.roundNumber || 1) <= 4 && final < 2) {
            let holdFree2 = false;
            if ((card.name === "shunshou" || card.name === "guohe") && typeof get.smartFoeTakeTarget === "function") {
              try {
                holdFree2 = !get.smartFoeTakeTarget(player, cache);
              } catch (e) {
                holdFree2 = false;
              }
              if (player.identity === "zhu") holdFree2 = false;
            }
            if (!holdFree2) {
              get.smartBump("unknownHold");
              return -6;
            }
          }
        }
      }
    }
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && !linking && typeof card === "object" && player && (card.name === "wugu" || card.name === "taoyuan")) {
      const groupScore = get.smartGroupCardScore(card, player);
      if (groupScore <= -6) {
        get.smartBump("group");
        return -10;
      }
    }
    if (lib.smartAI !== false && target && !linking && typeof card === "object" && player && (!player2 || player2 === player)) {
      const trickAdd = get.smartTrickDrawBonus(player, card, target);
      if (trickAdd > 0) {
        get.smartBump("trickDraw");
        final += trickAdd;
      }
    }
    if (lib.smartAI !== false && !linking && card.name === "tao" && target === player && player && typeof player.hasSkill === "function" && player.hasSkill("rende") && player.hp > 1 && player.hp < player.maxHp && player.countCards("h") >= 3) {
      get.smartBump("rendeTao");
      final -= 4;
    }
    if (lib.smartAI !== false && target && target !== player && typeof card === "object" && player && get.smartIsFoe(player, target)) {
      try {
        const plan = get.smartTeamPlan(player);
        if (plan.focus === target) final += get.tag(card, "damage") ? 1.2 : 0.6;
      } catch (e) {
      }
    }
    if (lib.smartAI !== false && target && !linking && typeof card === "object") {
      final += get.smartMemoryEffect(target, card, player2 || player);
    }
    if (lib.smartAI !== false && target && !linking && typeof card === "object") {
      const viewer = player2 || player;
      const att = cache.get.attitude(viewer, target);
      if (att <= 0 && (get.tag(card, "damage") || card.name === "juedou")) {
        if (target.hp <= 1) {
          final = final < 0 ? final * 1.35 - 1 : final * 1.35 + 1;
        } else if (target.hp === 2 && final < 0) {
          final *= 1.15;
        }
      }
    }
    // 修152d（用户口径）：伤害牌打友军的符号约束，不受 hardGate 开关控制。
    // 火攻/杀/决斗等对 att>0 的目标，不管原版和技能（如放逐）怎么把分翻正，最终一律压成负分。
    if (lib.smartAI !== false && !linking && target && target !== player && typeof card === "object" && player) {
      try {
        const viewerD152 = player2 || player;
        const attD152 = cache.get.attitude(viewerD152, target);
        const nmD152 = card.name || "";
        const dmgD152 = get.tag(card, "damage") || ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "jiedao", "qizha", "jinglei", "tiaoxin"].indexOf(nmD152) >= 0;
        if (dmgD152 && attD152 > 0 && final > 0) {
          get.smartBump("allyDmgClamp152");
          final = -Math.max(4, attD152 * 2);
        }
        // 修152e（用户口径）：顺/拆对同伙——只有帮清判定区的乐/兵/闪电（或顺白银狮子回血）才允许正分，其余压负。
        if ((nmD152 === "shunshou" || nmD152 === "guohe") && attD152 > 0 && final > 0) {
          let help152 = false;
          try {
            if (typeof target.getCards === "function") {
              const jn152 = (target.getCards("j") || []).map((c) => c && c.name);
              help152 = jn152.indexOf("lebu") >= 0 || jn152.indexOf("bingliang") >= 0 || jn152.indexOf("shandian") >= 0;
            }
          } catch (e152) {
            help152 = false;
          }
          if (!help152 && nmD152 === "shunshou") {
            try {
              if (typeof get.smartLionGift === "function" && get.smartLionGift(viewerD152, target) > 0) help152 = true;
            } catch (e152) {
            }
          }
          if (!help152) {
            get.smartBump("allyCtrlClamp152");
            final = -Math.max(20, 30 - attD152);
          }
        }
      } catch (eD152) {
      }
    }
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && target && target !== player && typeof card === "object" && player && (!player2 || player2 === player)) {
      if (get.smartImmuneCard(card, player, target)) {
        get.smartBump("armor");
        return -30;
      }
    }
    // 修53：出牌层友伤闸门。态度表算得对，是选目标时根本没读：
    //   r1951 颜良 对 主公 +10.00 照杀；r1956 蒋钦 对 队友 +8.75 连打 4 轮；
    //   r1973 整队反贼互评 6.75 仍互砍 9 次。这里在 effect 出口统一拦一次：
    // 对态度 ≥1（明确友军）的目标用【杀】系/【决斗】/【火攻】，判为极差，宁可不打。
    // 例外：① 被 [内奸锁定] 的共识目标（修48/49 集火要靠它）；② 内奸自己（收官要杀主公）。
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && !linking && target && target !== player && typeof card === "object" && player && (!player2 || player2 === player)) {
      get.smartBump("gateOff148");
      const ffNames = get._smartFfNames || (get._smartFfNames = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "shunshou", "guohe", "jiedao", "lebu", "bingliang", "tiesuo"]);
      if (ffNames.indexOf(card.name) >= 0) {
        // 修82：拆/顺队友判定区的乐、兵、闪电是帮忙，不归闸门管
        const jHelp = (card.name === "shunshou" || card.name === "guohe") && typeof target.countCards === "function" && target.countCards("j") > 0;
        if (!jHelp) {
          const campPen = get.smartCampGate(player, target, card, final);
          if (campPen !== null) {
            get.smartBump("campGate");
            return campPen;
          }
        }
        const lockWho = game && game._smartNeiLock && game._smartNeiLock.who;
        let isNei = false;
        try {
          isNei = player.identity === "nei" || (typeof get.smartCampOf === "function" && get.smartCampOf(player) === "N");
        } catch (e) {
          isNei = false;
        }
        if (!jHelp && !isNei && (!lockWho || target !== lockWho)) {
          let gAtt = 0;
          try {
            gAtt = cache.get.attitude(player2 || player, target);
          } catch (e) {
            gAtt = 0;
          }
          // 修73：闸门从"态度≥1 扣 14 分"升级为"有正向好感就硬拦"（判定见 smartAllyFireGate）。
          // 3.0.19 实测两个漏口：
          //   ① r21:04 张飞(zhu) 对曹丕(zhong，1 血 0 牌) 雷杀：当时态度只有 +0.90（没到 1），
          //      final 被铁索连环传导到 3 个敌人（司马懿/荀彧/张辽）的收益抬到 +8.89，
          //      压过打张辽的 +6.63 → 主公亲手砍死忠臣、还弃光全部手牌；
          //   ② r21:10 袁绍(zhu) 对夏侯惇(zhong) 杀：态度 5.70 被"自己给自己贴闪电"记的
          //      内奸嫌疑 2.88 夹到 -1.60，gAtt <= 0 连这道闸门都进不去。
          const gate73 = get.smartAllyFireGate(player2 || player, target, final);
          if (gate73 !== null) {
            get.smartBump("friendFire");
            return gate73;
          }
        }
      }
    }
    // 修109：场上还有明确敌人时，主忠/反不许顺手打「态度 0 的路人」。
    // 三份日志同一个病：孟获(主) 对 颜良文丑(忠、0.00) 用古锭刀收人头，旁边两个 -5.50 的反不管；
    // 标甘夫人(忠) 对 邓艾(忠、0.00) 出杀；曹丕(主) 对 邓艾(忠、0.00) 出杀。
    // 根因不是闸门没拦（有的局闸门根本没被调到），是估值只看「这一刀能打多少」，
    // 0 分路人身上「血少、没手牌、必中」的收益一旦为正就照样出手。
    // 口径：有真敌人（态度 ≤ -1.5）在场，就不许拿攻击牌去点非敌目标；没有敌人时才允许弃牌或小打。
    // 内奸不适用（内奸本来就可以按局势随便小打），也不碰锁定集火的目标。
    if (lib.smartHardGateOff148 !== true && lib.smartAI !== false && !linking && target && target !== player && typeof card === "object" && player && (!player2 || player2 === player)) {
      const nfNames = get._smartNfNames || (get._smartNfNames = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "jiedao", "qizha", "jinglei", "tiaoxin"]);
      if (nfNames.indexOf(card.name) >= 0) {
        const viewerNf = player2 || player;
        const svNf = get.smartCampOf(viewerNf);
        let skipNf = false;
        try {
          const lockNf = game && game._smartNeiLock && game._smartNeiLock.who;
          if (lockNf && lockNf === target) skipNf = true;
        } catch (e) {
          skipNf = false;
        }
        if (!skipNf && (svNf === "M" || svNf === "F")) {
          let tAttNf = 0;
          try {
            tAttNf = get.attitude(viewerNf, target) || 0;
          } catch (e) {
            tAttNf = 0;
          }
          if (tAttNf > -0.5) {
            let hasFoeNf = false;
            for (const q of (game && game.players) || []) {
              if (!q || q === viewerNf || q === target) continue;
              if (typeof q.isAlive === "function" && !q.isAlive()) continue;
              let qaNf = 0;
              try {
                qaNf = get.attitude(viewerNf, q) || 0;
              } catch (e) {
                qaNf = 0;
              }
              if (qaNf <= -1.5) {
                hasFoeNf = true;
                break;
              }
            }
            if (hasFoeNf) {
              get.smartBump("noFoeHold");
              const baseNf = typeof final === "number" && !isNaN(final) ? Math.min(final, 0) : 0;
              return baseNf - 25;
            }
          }
        }
      }
    }
    // 修184：完全免疫牌在进入修175档位前强制归零，清掉前面任何残血/集火/记忆类加分。
    if (immuneZero184) {
      final = 0;
    }
    if (lib.smartAI !== false && !linking && target && target !== player && typeof card === "object" && player && (!player2 || player2 === player)) {
      if (get.smartZhuqueSkip180(target, card, player, player2)) return 0;
      try {
        const viewer175 = player2 || player;
        let att175 = 0;
        try { att175 = cache.get.attitude(viewer175, target); } catch (e175a) { att175 = 0; }
        final = get.smartStanceScore175(viewer175, target, card, final, result2, att175);
      } catch (e175c) {
      }
    }
    if (lib.smartAI !== false && target && target !== player && player && (!player2 || player2 === player)) {
      final = get.smartHealEnemyFinal186(player, target, card, final);
    }
    // 修55：把"这张牌打谁"的候选评估记下来，一局里只留最近 6 组、每组最多 12 个候选。
    // 目的：以后有人问「为什么打他」，日志里能直接看到当时每个候选的 态度 / 估值。
    if (lib.smartAI !== false && get._smartNoTrace207 !== true && get._smartZhuqueEval180 !== true && !linking && target && target !== player && typeof card === "object" && player) {
      try {
        const trNames = get._smartTrNames || (get._smartTrNames = ["sha", "huosha", "leisha", "bingsha", "juedou", "huogong", "jiedao", "qizha", "jinglei", "tiaoxin"]);
        if (trNames.indexOf(card.name) >= 0) {
          const st = _status;
          const key = (player.playerid || player.name || "?") + "|" + card.name + "|" + (game.roundNumber || 0) + "|" + (st.turn || 0);
          let tr = st._smartTr;
          if (!tr || tr.key !== key) {
            tr = { key, round: game.roundNumber || 0, who: player, card: card.name, rows: [] };
            st._smartTr = tr;
            st._smartTrAll = st._smartTrAll || [];
            st._smartTrAll.push(tr);
            if (st._smartTrAll.length > 6) st._smartTrAll.shift();
          }
          if (tr.rows.length < 12 && !tr.rows.some((r) => r.t === target)) {
            let att = 0;
            try {
              att = cache.get.attitude(player2 || player, target);
            } catch (e) {
              att = 0;
            }
            tr.rows.push({ t: target, v: Math.round(final * 100) / 100, att: Math.round(att * 100) / 100 });
          }
        }
      } catch (e) {
      }
    }
    return final;
  }
  damageEffect(target, player, viewer, nature) {
    if (get.itemtype(nature) == "natures") {
      var natures = get.natureList(nature);
      return natures.map((n) => get.damageEffect(target, player, viewer, n)).reduce((p, c) => p + c, 0) / (natures.length || 1);
    }
    if (!player) {
      player = target;
    }
    if (!viewer) {
      viewer = target;
    }
    var name = "damage";
    if (nature == "fire") {
      name = "firedamage";
    } else if (nature == "thunder") {
      name = "thunderdamage";
    } else if (nature == "ice") {
      name = "icedamage";
    }
    var eff = get.effect(target, { name }, player, viewer);
    if (eff > 0 && target.hujia > 0) {
      return eff / 1.3;
    }
    return eff;
  }
  /**
   * 获取动态变量的实际值。
   *
   * 当source为函数时，使用剩余参数执行该函数并返回结果；否则直接返回source。
   *
   * > 在我看到本体的用法时，我似乎理解了为什么有这种API
   * > 但还是很神金，而且命名也有问题
   *
   * @template T
   * @template { any[] } U
   * @param { T | ((...args: U) => T) } source 动态变量或用于计算动态变量的函数
   * @param { U } args 传给source函数的参数
   * @returns { T } source为函数时返回函数执行结果，否则返回source本身
   */
  dynamicVariable(source, ...args) {
    if (typeof source === "function") {
      return source(...args);
    }
    return source;
  }
  recoverEffect(target, player, viewer) {
    if (target.hp == target.maxHp) {
      return 0;
    }
    if (!player) {
      player = target;
    }
    if (!viewer) {
      viewer = target;
    }
    return get.effect(target, { name: "recover" }, player, viewer);
  }
  buttonValue(button) {
    const card = button.link;
    const player = get.owner(card) || _status.event.player;
    if (player.getCards("j").includes(card)) {
      const vcard = get.autoViewAs({ name: card.viewAs || card.name, cards: [card] }, [card]);
      return get.effect(player, vcard, player, player);
    }
    if (player.getCards("e").includes(card)) {
      const evalue = get.value(card, player);
      if (player.hasSkillTag("noe")) {
        return evalue / 1145141919810;
      }
      return evalue;
    }
    if (!player.getCards("h").includes(card) || player.hasSkillTag("noh")) {
      return 0.1;
    }
    if (!button.classList?.contains("blank")) {
      return get.value(card);
    }
    const nh = player.countCards("h");
    return 3 * Math.exp(-0.2 * nh) + Math.max(0, 4 - nh) * 0.5 + 0.1;
  }
  attitude2(to) {
    return get.attitude(_status.event.player, to);
  }
  /**
   * Get the number of a skill's item's length
   *
   * 获取一个转换技的转换项数
   * @param {string} skill 技能名
   * @param {Player} player
   * @returns {number}
   */
  zhuanhuanItemNum(skill, player) {
    if (!get.is.zhuanhuanji(skill, player)) {
      return 0;
    }
    const info = lib.skill[skill];
    if ("zhuanhuanLimit" in info) {
      const { zhuanhuanLimit } = info;
      if (typeof zhuanhuanLimit === "function") {
        return parseInt(zhuanhuanLimit(skill, player));
      }
      return parseInt(zhuanhuanLimit);
    }
    return 2;
  }
  // /**
  //  *
  //  * 根据id获取一个特殊名词的翻译
  //  * @param {string} id 特殊名词在lib.poptipMap的id
  //  * @returns {string}
  //  */
  // poptipName(id) {
  // 	return lib.poptip.getName(id);
  // }
  // /**
  //  *
  //  * 根据id获取一个特殊名词的解释
  //  * @param {string} id 特殊名词在lib.poptipMap的id
  //  * @returns {string}
  //  */
  // poptipInfo(id) {
  // 	return lib.poptip.getInfo(id);
  // }
  /**
   * @overload
   * @param {string} poptip 特殊名词的id/技能id/卡牌id
   * @returns {string}
   */
  /**
   * @overload
   * @param {object} poptip
   * @param {string} poptip.id 对应特殊名词id
   * @param {string} poptip.type 特殊名词的类型
   * @param {string} poptip.name 特殊名词
   * @param {string} [poptip.info] 对应解释
   * @param {string | ((dialog: Dialog, poptip: string) => Dialog)} [poptip.dialog] 自定义框
   * @returns {string}
   */
  /**
   * 生成一个超链接格式用于查看特殊名词的解释
   * @param {string | object} poptip
   * @returns {string}
   */
  poptip(poptip) {
    return lib.poptip.getElement(poptip);
  }
  /**
   * 获取角色原皮对应的图片路径
   * @param { string } name
   * @returns {string | null}
   */
  skinPath(name) {
    if (!name) {
      return null;
    }
    let src, ext = ".jpg", subfolder = "default";
    let dbimage = null, extimage = null, modeimage = null, nameinfo = get.character(name), gzbool = false;
    if (nameinfo.skinPath) {
      if (nameinfo.skinPath.startsWith("ext:")) {
        return nameinfo.skinPath.replace(/^ext:/, "extension/");
      }
      return nameinfo.skinPath;
    }
    const mode = get.mode();
    if (lib.characterPack[`mode_${mode}`] && lib.characterPack[`mode_${mode}`][name]) {
      if (mode === "guozhan") {
        if (name.startsWith("gz_shibing")) {
          name = name.slice(3, 11);
        } else {
          if (lib.config.mode_config.guozhan.guozhanSkin && nameinfo && nameinfo.hasSkinInGuozhan) {
            gzbool = true;
          }
          name = name.slice(3);
        }
      } else {
        modeimage = mode;
      }
    } else if (name.includes("::")) {
      name = name.split("::");
      modeimage = name[0];
      name = name[1];
    }
    let imgPrefixUrl;
    if (!modeimage && nameinfo) {
      if (nameinfo.img) {
        imgPrefixUrl = nameinfo.img;
      } else if (nameinfo.trashBin) {
        for (const value of nameinfo.trashBin) {
          if (value.startsWith("img:")) {
            imgPrefixUrl = value.slice(4);
            break;
          } else if (value.startsWith("ext:")) {
            extimage = value;
            break;
          } else if (value.startsWith("db:")) {
            dbimage = value;
            break;
          } else if (value.startsWith("mode:")) {
            modeimage = value.slice(5);
            break;
          } else if (value.startsWith("character:")) {
            name = value.slice(10);
            break;
          }
        }
      }
    }
    if (imgPrefixUrl) {
      src = imgPrefixUrl;
    } else if (extimage) {
      src = extimage.replace(/^ext:/, "extension/");
    } else if (dbimage) {
      src = dbimage.slice(3);
    } else if (modeimage) {
      src = `image/mode/${modeimage}/character/${name}${ext}`;
    } else {
      src = `image/character/${gzbool ? "gz_" : ""}${name}${ext}`;
    }
    return `${src.split("/").slice(0, -2).join("/")}/skin/${name}/`;
  }
  /**
   * 将URL转换成相对于无名杀根目录的路径
   *
   * ---
   *
   * 在无名杀正式过渡到http协议前，无名杀的路径在不同端拥有不同的情况:
   * - 网页端: 除了`db`外，没任何可能
   * - 电脑端(electron): 和`node.js`保持一致
   * - 手机端(cordova): 需要使用`cordova`的`cordova-plugin-file`插件实现，有较为严格的限制
   *
   * 故之前的路径API基本如下:
   * - 网页端完全不考虑
   * - 使用`lib.assetURL + <relative path>`的形式，其中`lib.assetURL`的值为:
   *   - 在网页端和电脑端为空字符串
   *   - 在手机端为无名杀包的`externalApplicationStorageDirectory`里（也就是`Android/data/<app-id>/`）
   *
   * 现在无名杀即将踏入http协议，也早已用上了ES Module，故活用`import.meta.url`来提供路径理应被重视，`URL`也理应成为路径的主要构成
   *
   * 然而由于之前的API混乱且针对多端有不同的情况，故需要提供函数，来方便提供调用旧API的情况
   *
   * @param {URL} url - 需要转换的URL对象
   * @param {boolean} [addAssetURL=false] - 是否需要在函数内加上`lib.assetURL`，
   * 默认为`false`，当为`true`时会在协议为`file`时增加`lib.assetURL`
   * @returns {string}
   *
   * @example
   * // 当前文件以"noname/get/index.js"举例
   * let parsedPath = get.relativePath(import.meta.url, true);
   * console.assert(parsedPath == `${lib.assetURL}noname/get/index.js`);
   */
  relativePath(url, addAssetURL = false) {
    let base = lib.path.relative(decodeURI(rootURL.pathname), decodeURI(url.pathname));
    if (addAssetURL && rootURL.protocol == "file:") {
      base = `${lib.assetURL}${base}`;
    }
    return base;
  }
  /**
   * 通过`FileReader`，将Blob转换成对应内容的[Data URL](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Basics_of_HTTP/Data_URLs)
   *
   * @async
   * @param {Blob} blob - 需要转换的内容
   * @returns {Promise<URL>} 对应Blob内容的
   *
   * @example
   * let text = "Hello, World!";
   * console.assert(btoa(text) === "SGVsbG8sIFdvcmxkIQ==");
   *
   * let blob = new Blob([text], { type: "text/plain" });
   * let url = await get.dataUrlAsync(blob);
   * console.assert(url.href === "data:text/plain;base64,SGVsbG8sIFdvcmxkIQ==");
   */
  dataUrlAsync(blob) {
    return new Promise((resolve, reject) => {
      let fileReader = new FileReader();
      fileReader.onload = resolve;
      fileReader.onerror = reject;
      fileReader.readAsDataURL(blob);
    }).then((event) => new URL(event.target.result));
  }
  /**
   * 通过`Get#blobFromUrl`读取data URL的内容，转换成Blob后返回生成的blob URL
   *
   * > 实际上所有的URL都能通过此方法读取
   *
   * 该方法具有缓存，同一data URL仅会返回同一blob URL
   *
   * 该方法相比`get.objectURL`，会保留文件的类型
   *
   * ---
   *
   * > 其实我不确定`get.objectURL`是否有实际意义上的需求，我也不确定`get.objectURL`不保留类型是否是刚需，但既然原先就存在，那么就不要动
   *
   * @async
   * @param {string | URL} dataUrl - 需要转换的data URL
   * @returns {Promise<URL>}
   */
  async objectUrlAsync(dataUrl) {
    let dataString = dataUrl instanceof URL ? dataUrl.href : dataUrl;
    const objectURLMap = lib.objectURL;
    if (objectURLMap.has(dataString)) {
      return new URL(objectURLMap.get(dataString));
    }
    let blob = await this.blobFromUrl(dataUrl);
    const objectURL = URL.createObjectURL(blob);
    objectURLMap.set(dataString, objectURL);
    return new URL(objectURL);
  }
  /**
   * 读取给定的URL，将其中的内容转换成Blob
   *
   * 在File协议下通过无名杀自带的文件处理函数读取内容，其他协议通过`fetch`读取内容
   *
   * @async
   * @param {string | URL} url - 需要读取的URL
   * @returns {Promise<Blob>}
   */
  blobFromUrl(url) {
    let link = url instanceof URL ? url : new URL(url);
    return link.protocol == "file:" ? game.promises.readFile(get.relativePath(link)).then((buffer) => new Blob([buffer])) : fetch(link).then((response) => response.blob());
  }
  /**
   *
   * @param {[majorVersion: number, minorVersion: number, patchVersion: number]} require 需求的版本号
   * @param {[majorVersion: number, minorVersion: number, patchVersion: number]} current 浏览器环境本身的版本号
   * @returns
   */
  checkVersion(require2, current) {
    if (current.length > require2.length) {
      current.length = require2.length;
    }
    let flag = false;
    for (let i = 0; i < current.length; ++i) {
      if (isNaN(current[i])) {
        flag = true;
        continue;
      }
      if (flag) {
        return false;
      }
      if (require2[i] > current[i]) {
        return false;
      }
      if (current[i] > require2[i]) {
        return true;
      }
    }
    return true;
  }
  /**
   * 获取当前内核版本信息
   *
   * 目前仅考虑`chrome`, `firefox`和`safari`三种浏览器的信息，其余均归于其他范畴
   *
   * > 其他后续或许会增加，但`IE`永无可能
   *
   * @returns {["firefox" | "chrome" | "safari" | "other", number, number, number]}
   */
  coreInfo() {
    if (typeof window.process != "undefined" && typeof window.process.versions == "object") {
      if (window.process.versions.chrome) {
        return parseVersion("chrome", window.process.versions.chrome);
      }
    }
    if (typeof navigator.userAgentData != "undefined") {
      const userAgentData = navigator.userAgentData;
      if (userAgentData.brands && userAgentData.brands.length) {
        const brand = userAgentData.brands.find(({ brand: brand2 }) => {
          let str = brand2.toLowerCase();
          return str.includes("chrome") || str.includes("chromium");
        });
        if (brand) {
          return ["chrome", parseInt(brand.version), 0, 0];
        }
      }
    }
    const regex = /(firefox|chrome|safari)\/(\d+(?:\.\d+)+)/;
    let result = userAgentLowerCase.match(regex);
    if (result == null) {
      return ["other", NaN, NaN, NaN];
    }
    if (result[1] !== "safari") {
      return parseVersion(result[1], result[2]);
    }
    if (/macintosh/.test(userAgentLowerCase)) {
      result = userAgentLowerCase.match(/version\/(\d+(?:\.\d+)+).*safari/);
      if (result == null) {
        return ["other", NaN, NaN, NaN];
      }
    } else {
      let safariRegex = /(?:iphone|ipad); cpu (?:iphone )?os (\d+(?:_\d+)+)/;
      result = userAgentLowerCase.match(safariRegex);
      if (result == null) {
        return ["other", NaN, NaN, NaN];
      }
    }
    return parseVersion("safari", result[1]);
    function parseVersion(coreName, versions) {
      const [major, minor, patch] = versions.split(".");
      const majorVersion = parseInt(major);
      if (Number.isNaN(majorVersion)) {
        return [coreName, NaN, NaN, NaN];
      }
      return [coreName, majorVersion, parseInt(minor) || 0, parseInt(patch) || 0];
    }
  }
}
function freezeSlot(obj, key) {
  const descriptor = Reflect.getOwnPropertyDescriptor(obj, key);
  if (!descriptor) {
    return;
  }
  descriptor.writable = false;
  descriptor.configurable = false;
  Reflect.defineProperty(obj, key, descriptor);
}
freezeSlot(Get.prototype, "isFunctionBody");
freezeSlot(Get.prototype, "pureFunctionStr");
freezeSlot(Get.prototype, "funcInfoOL");
freezeSlot(Get.prototype, "infoFuncOL");
addDict(dictionary);
let get = new Get();
let setGet = (instance) => {
  get = instance || new Get();
  if (lib.config.dev) {
    window.get = get;
  }
};
export {
  Get,
  Is,
  Promises,
  get,
  setGet
};

/* 热更版本接管：APK 内置的 game/update.js 不会随热更更新，界面版本号会一直停在安装包版本。
   这里等 lib 初始化完成后接管一次，让“游戏版本”和“更新说明”跟热更版本对齐。 */
try {
  if (typeof document !== "undefined") {
    let tries = 0;
    const tick = () => {
      try {
        get.smartInitZhuque180();
      } catch (e180tick) {
      }
      try {
        if (typeof get !== "undefined" && get && get.smartHotPurgeOldCaches) get.smartHotPurgeOldCaches();
      } catch (e190p) {
      }
      if (typeof get !== "undefined" && get && get.smartHotTakeover && get.smartHotTakeover()) {
        if (get.smartHotInstallChangeLogHook && get.smartHotInstallChangeLogHook()) {
          return;
        }
        if (++tries < 60) {
          setTimeout(tick, 300);
        }
        return;
      }
      if (++tries < 120) {
        setTimeout(tick, 500);
      }
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(tick, 200));
    } else {
      setTimeout(tick, 200);
    }
  }
} catch (e) {}