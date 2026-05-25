function timeBonus(num: number) {
    return num
}

function discard(num: number) {
    return num
}

function draw(num: number) {
    return num
}

function expand(num: number) {
    return num
}

function duplicate(num: number) {
    return num
}

function move(num: number) {
    return num
}

function randomizeQuestion() {
    return false
}

function vetoQuestion() {
    return false
}

function enviar(carta:any){
    console.log(carta)
}

export default function usarCarta(num: number, aux:number = 0){
    switch(num){
        case 0:{timeBonus(3); break;}
        case 1:{timeBonus(6); break;}
        case 2:{timeBonus(9); break;}
        case 3:{timeBonus(12); break;}
        case 4:{discard(1); draw(2); break;}
        case 5:{discard(2); draw(3); break;}
        case 6:{discard(1); expand(2); break;}
        case 7:{duplicate(aux); break;}
        case 8:{randomizeQuestion(); break;}
        case 9:{vetoQuestion(); break;}
    }

    if(num > 9){
        enviar(num)
    }
}

export const CARD_ASSETS = [
    require("../../assets/cartas/time_bonus_5.png"),
    require("../../assets/cartas/time_bonus_10.png"),
    require("../../assets/cartas/time_bonus_15.png"),
    require("../../assets/cartas/time_bonus_20.png"),
    require("../../assets/cartas/time_bonus_30.png"),
    require("../../assets/cartas/powerup_discard_1_draw_2.png"),
    require("../../assets/cartas/powerup_discard_2_draw_3.png"),
    require("../../assets/cartas/powerup_draw_1_expand_1.png"),
    require("../../assets/cartas/powerup_duplicate_another_card.png"),
    require("../../assets/cartas/powerup_move.png"),
    require("../../assets/cartas/powerup_randomize_question.png"),
    require("../../assets/cartas/powerup_veto_question.png"),
    require("../../assets/cartas/curse_bridge_troll.png"),
    require("../../assets/cartas/curse_cairn.png"),
    require("../../assets/cartas/curse_distant_cuisine.png"),
    require("../../assets/cartas/curse_drained_brain.png"),
    require("../../assets/cartas/curse_egg_partner.png"),
    require("../../assets/cartas/curse_endless_tumble.png"),
    require("../../assets/cartas/curse_gamblers_feet.png"),
    require("../../assets/cartas/curse_hidden_hangman.png"),
    require("../../assets/cartas/curse_impressionable_consumer.png"),
    require("../../assets/cartas/curse_jammed_door.png"),
    require("../../assets/cartas/curse_labyrinth.png"),
    require("../../assets/cartas/curse_lemon_phylactery.png"),
    require("../../assets/cartas/curse_luxury_car.png"),
    require("../../assets/cartas/curse_mediocre_travel_agent.png"),
    require("../../assets/cartas/curse_overflowing_chalice.png"),
    require("../../assets/cartas/curse_ransom_note.png"),
    require("../../assets/cartas/curse_right_turn.png"),
    require("../../assets/cartas/curse_spotty_memory.png"),
    require("../../assets/cartas/curse_the_bird_guide.png"),
    require("../../assets/cartas/curse_the_unguided_tourist.png"),
    require("../../assets/cartas/curse_the_uturn.png"),
    require("../../assets/cartas/curse_urban_explorer.png"),
    require("../../assets/cartas/curse_water_weight.png"),
    require("../../assets/cartas/curse_zoologist.png"),
];