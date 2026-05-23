import { View, Text, Image } from "react-native";

export default function QuestionTab({ title, subTitle, questions, color, page_image }: { title: string, subTitle: string, questions: Array<string>, color: string, page_image: any }) {
    return (
        <View style={{ width: "90%", gap: 20 }}>
            <View style={{ flexDirection: "row", gap: 20 }}>
                <View style={{ padding: 20, backgroundColor: color }}>
                    <Image source={page_image} style={{ width: 40, height: 40 }} />
                </View>
                <View style={{ flexDirection: 'column', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 30, fontWeight: 'bold' }}>{title}</Text>
                    <Text style={{ fontSize: 22 }}>{subTitle}</Text>
                </View>
            </View>
            <View style={{ width: '100%', height: 5, borderWidth: 3, borderColor: color }}></View>
            <View style={{ flexWrap: 'wrap', flexDirection: "row", justifyContent: 'space-between', gap: 20 }}>
                {questions.map((question, index) => (
                    <View key={index} style={{ padding: 20, backgroundColor: color }}>
                        <Image style={{ width: 40, height: 40 }} />
                    </View>
                ))}
            </View>
        </View>
    )
}