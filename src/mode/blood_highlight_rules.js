"use strict";

var oop = require("../lib/oop");
var TextHighlightRules = require("./text_highlight_rules").TextHighlightRules;

var BloodHighlightRules = function() {
    var identifier = "(?:r#)?[a-zA-Z_]\\w*";
    var intSuffix = "(?:[ui](?:8|16|32|64))?\\b";
    var escapeRe = /\\(?:["'\\nrt0]|x[0-9a-fA-F]{2}|u\{\+?[0-9a-fA-F]+\})/;

    var keywordMapper = this.createKeywordMapper({
        "storage.type": "fn|struct|enum|trait|impl|service|layer|bundle|type|test|prop|namespace|let|const",
        "storage.modifier": "pub|priv|mut|move|view|linear|shareable|extern|default|dyn",
        "keyword.control": "if|else|match|loop|while|for|in|continue|return|break|try|catch|defer|errdefer|provide",
        "keyword.other": "requires|ensures|needs|fails|where|from|is|assert|fail|quote",
        "constant.language.boolean": "true|false",
        "variable.language": "self|Self",
        "support.type": "bool|str|u8|u16|u32|u64|i8|i16|i32|i64|f16|f32|f64"
    }, "identifier");

    this.$rules = {
        "start": [{
            token: "comment.line.shebang",
            regex: /^#!.*$/
        }, {
            token: "comment.line.documentation",
            regex: /\/\/\/.*$/
        }, {
            token: "comment.line.double-slash",
            regex: /\/\/.*$/
        }, {
            token: "string.quoted.raw",
            regex: /r#*"/,
            onMatch: function(value, currentState, stack) {
                stack.unshift("rawString", value.slice(1, -1), currentState);
                return this.token;
            },
            next: "rawString"
        }, {
            token: "string.quoted.block.start",
            regex: /"""(?=\s*$)/,
            push: "blockString"
        }, {
            token: "string.quoted.double.start",
            regex: /[bc]"/,
            push: "byteString"
        }, {
            token: "string.quoted.double.start",
            regex: /"/,
            push: "string"
        }, {
            token: "string.quoted.single",
            regex: "'(?:" + escapeRe.source + "|[\\ud800-\\udbff][\\udc00-\\udfff]|[^\\\\'])'"
        }, {
            token: "constant.numeric",
            regex: "0(?:[xX][0-9a-fA-F][0-9a-fA-F_]*|[oO][0-7][0-7_]*|[bB][01][01_]*)" + intSuffix
        }, {
            token: "constant.numeric",
            regex: /\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?(?:f32|f64|[ui](?:8|16|32|64))?\b/
        }, {
            token: "variable.annotation",
            regex: /@#?[a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)*/
        }, {
            token: "paren.lparen",
            regex: /\$\{/,
            push: "interpolation"
        }, {
            token: "variable.interpolation",
            regex: /\$(?:[a-zA-Z_]\w*|(?=\())/
        }, {
            token: ["storage.type", "text", "entity.name.namespace"],
            regex: "(namespace)(\\s+)(" + identifier + "(?:\\." + identifier + ")*)"
        }, {
            token: ["storage.type", "text", "entity.name.type", "entity.name.function"],
            regex: "(fn)(\\s+)((?:" + identifier + "\\.)*)(" + identifier + ")"
        }, {
            token: "identifier",
            regex: /r#[a-zA-Z_]\w*/
        }, {
            token: ["punctuation.operator", "support.function"],
            regex: /(\.)((?:r#)?[a-z_]\w*)(?=\s*\()/
        }, {
            token: ["punctuation.operator", "variable.other.member"],
            regex: /(\.)((?:r#)?[a-z_]\w*)/
        }, {
            token: "keyword.control",
            regex: /(?:scope(?=\s*(?:\{|\(\s*max_concurrency\s*=))|with_timeout(?=\s*\()|(?:fork|all|race_ok|race)(?=\s*\{))/
        }, {
            token: "support.type",
            regex: /(?:simd|buf)(?=\s*<)/
        }, {
            token: "entity.name.type",
            regex: /(?!Self\b)[A-Z]\w*/
        }, {
            token: function(value) {
                var token = keywordMapper(value);
                return token == "identifier" ? "support.function" : token;
            },
            regex: /[a-z_]\w*(?=\s*\()/
        }, {
            token: keywordMapper,
            regex: /[a-zA-Z_]\w*/
        }, {
            token: "keyword.operator",
            regex: /->|=>|\.\.[.=]?|<<=?|>>=?|&&|\|\||\?\?|[-+*\/%&|^!=<>]=|[-+*\/%&|^!~=<>?]/
        }, {
            token: "punctuation.operator",
            regex: /[.,:;]/
        }, {
            token: "paren.lparen",
            regex: /[\[({]/
        }, {
            token: "paren.rparen",
            regex: /[\])}]/
        }, {
            token: "text",
            regex: /\s+/
        }],

        "escapes": [{
            token: "constant.character.escape",
            regex: escapeRe
        }],

        "templateParts": [{
            include: "escapes"
        }, {
            token: "constant.character.escape",
            regex: /\$\$/
        }, {
            token: "paren.lparen",
            regex: /\$\{/,
            push: "interpolation"
        }, {
            token: "variable.interpolation",
            regex: /\$[a-zA-Z_]\w*/
        }],

        "string": [{
            token: "string.quoted.double.end",
            regex: /"/,
            next: "pop"
        }, {
            include: "templateParts"
        }, {
            defaultToken: "string.quoted.double"
        }],

        "blockString": [{
            token: "string.quoted.block.end",
            regex: /^\s*"""/,
            next: "pop"
        }, {
            include: "templateParts"
        }, {
            defaultToken: "string.quoted.block"
        }],

        "byteString": [{
            token: "string.quoted.double.end",
            regex: /"/,
            next: "pop"
        }, {
            include: "escapes"
        }, {
            defaultToken: "string.quoted.double"
        }],

        "rawString": [{
            token: "string.quoted.raw",
            regex: /"#*/,
            onMatch: function(value, currentState, stack) {
                var hashes = stack[1];
                if (value.length <= hashes.length) {
                    this.next = "rawString";
                } else {
                    stack.shift();
                    stack.shift();
                    this.next = stack.shift() || "start";
                }
                return this.token;
            },
            next: "start"
        }, {
            defaultToken: "string.quoted.raw"
        }],

        "interpolation": [{
            token: "paren.rparen",
            regex: /\}/,
            next: "pop"
        }, {
            token: "paren.lparen",
            regex: /\{/,
            push: "interpolation"
        }, {
            include: "start"
        }]
    };

    this.normalizeRules();
};

BloodHighlightRules.metaData = {
    fileTypes: ["blood"],
    name: "Blood"
};

oop.inherits(BloodHighlightRules, TextHighlightRules);

exports.BloodHighlightRules = BloodHighlightRules;
