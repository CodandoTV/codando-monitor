class Contributor {
  const Contributor({
    required this.login,
    required this.avatarUrl,
    required this.htmlUrl,
    required this.contributions,
    required this.isBot,
  });

  factory Contributor.fromJson(Map<String, dynamic> json) {
    return Contributor(
      login: json['login'] as String? ?? '',
      avatarUrl: json['avatarUrl'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? '',
      contributions: json['contributions'] as int? ?? 0,
      isBot: json['isBot'] as bool? ?? false,
    );
  }

  final String login;
  final String avatarUrl;
  final String htmlUrl;
  final int contributions;
  final bool isBot;

  Map<String, dynamic> toJson() => {
    'login': login,
    'avatarUrl': avatarUrl,
    'htmlUrl': htmlUrl,
    'contributions': contributions,
    'isBot': isBot,
  };
}
