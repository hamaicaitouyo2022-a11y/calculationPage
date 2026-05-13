"use strict";
const POST_URL = 'https://docs.google.com/forms/u/0/d/e/1FAIpQLSeHfOOSzSyOWY9VjrOrzTPwubVZ0_sXj1pitxUwAg5lVnVSDw/formResponse';
const ENTRY_GENDER = 'entry.1711854582';
const ENTRY_AGE = 'entry.1551939537';
const ENTRY_HEIGHT = 'entry.1018298233';
const ENTRY_WEIGHT = 'entry.428240508';
const ENTRY_CREATININE = 'entry.292335751';
const ENTRY_DOSAGE = 'entry.933677186';
const ENTRY_RECOMMEND = 'entry.884693427';
const ENTRY_CLEARANCE = 'entry.1810497595';
const ENTRY_SURFACEAREA = 'entry.796483473';
const ENTRY_PATIENT = 'entry.995271045';

/****************************************************
 * initial process
 */

$(() => {
    $("#btn-next").on("click", () => { screen_go_result(); });
    $("#btn-back").on("click", () => { screen_show_input(); });
    screen_show_input();
});

/****************************************************
 * screen change functions
 */

function screen_go_result() {
    if (!screen_can_go_to_result()) {
        return;
    }
    const input_value = mapping_input_value_to_memory();
    const output_value = calculate_s1_volume(input_value);
    mapping_memory_to_result_screen(input_value, output_value);
    screen_show_result();
    send_data_to_form(input_value, output_value);
}

function screen_can_go_to_result() {
    const form = document.getElementById("main-form")
    return form.reportValidity();
}

function screen_show_result() {
    $("#input-area").hide();
    $("#result-area").show();

}

function screen_show_input() {
    $("#input-area").show();
    $("#result-area").hide();

}

/****************************************************
 * data structure functions
 */

function data_input_structure(gender, age, height, weight, scr, patient) {
    return { gender, age, height, weight, scr, patient }
}

function data_output_structure(bsa, clcr, s1, dose) {
    return { bsa, clcr, s1, dose }
}

/****************************************************
 * mapping functions
 */

function mapping_input_value_to_memory() {
    const gender = $("input[name='gender']:checked").val();
    const age    = $("#age").val();
    const height = $("#height").val();
    const weight = $("#weight").val();
    const scr    = $("#scr").val();
    const patient = $("input[name='patient']:checked").val();
    return data_input_structure(Number(gender), Number(age), Number(height), Number(weight), Number(scr), Number(patient));
}

function mapping_memory_to_result_screen(input, output) {
    $("#result-gender").text(input.gender === 1 ? "男性" : "女性");
    $("#result-age").text(input.age);
    $("#result-height").text(input.height);
    $("#result-weight").text(input.weight);
    $("#result-scr").text(input.scr);
    $("#result-bsa").text(round_with_decimal_place(output.bsa, 3));
    $("#result-clcr").text(round_with_decimal_place(output.clcr, 1));
    $("#result-s1").text(output.s1);
    $("#result-dose").text(round_with_decimal_place(output.dose, 0));
    mapping_memory_to_table(output);
}

function round_with_decimal_place(val, decimalPlace) {
    const base = Math.pow(10, decimalPlace) * 1.0;
    return Math.round(val * base) / base;
}

function mapping_memory_to_table(output) {
    const target = $(`#recommended-dosage-${output.s1}`);
    remove_mapping_memory_of_table();
    target.addClass("flash-area");
}

function remove_mapping_memory_of_table() {
    $(".flash-area").removeClass("flash-area");
}

/****************************************************
 * calculate functions
 */

function calculate_s1_volume(input) {
    const {
        gender,
        age,
        height,
        weight,
        scr,
        patient} = input

    const bsa = 0.007184 * Math.pow(height, 0.725) * Math.pow(weight, 0.425);

    const clcr = gender === 1
      ? ( (140.0 - age) * weight ) / (72.0 * scr)
      : 0.85 * ( (140.0 - age) * weight ) / (72.0 * scr)

    const gender_value = gender;
    const dose = 0.7239 * (14.5 + 8.23 * gender_value + 0.301 * clcr) * bsa * 2;

    const s1_recommnend = (() => {
        if      (dose <  45) return  40;
        else if (dose <  55) return  50;
        else if (dose <  70) return  60;
        else if (dose <  90) return  80;
        else if (dose < 110) return 100;
        else if (dose < 125) return 120;
        else if (dose < 135) return 130;
        else if (dose < 145) return 140;
        else                return 150;
    })();
    return data_output_structure(bsa, clcr, s1_recommnend, dose);
}
/****************************************************
 * data transfer functions
 */
function send_data_to_form(input, output) {
    fetch(POST_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `${ENTRY_GENDER}=${input.gender}&${ENTRY_AGE}=${input.age}
        &${ENTRY_HEIGHT}=${input.height}&${ENTRY_WEIGHT}=${input.weight}
        &${ENTRY_CREATININE}=${input.scr}&${ENTRY_DOSAGE}=${output.s1}
        &${ENTRY_SURFACEAREA}=${output.bsa}&${ENTRY_CLEARANCE}=${output.clcr}
        &${ENTRY_RECOMMEND}=${output.dose}&${ENTRY_PATIENT}=${input.patient}`
    });
}

