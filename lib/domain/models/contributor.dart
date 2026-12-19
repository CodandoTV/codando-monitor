class Contributor {
  const Contributor({
    required this.login,
    required this.avatarUrl,
    required this.htmlUrl,
    required this.contributions,
    required this.isBot,
  });

  factory Contributor.fromJson(Map<String, dynamic> json) {
    final login = json['login'] as String? ?? '';
    final type = json['type'] as String? ?? 'User';
    return Contributor(
      login: login,
      avatarUrl: json['avatarUrl'] as String? ?? json['avatar_url'] as String? ?? '',
      htmlUrl:
          json['htmlUrl'] as String? ??
          json['html_url'] as String? ??
          (login.isNotEmpty ? 'https://github.com/$login' : ''),
      contributions: json['contributions'] as int? ?? 0,
      isBot: json['isBot'] as bool? ?? (type == 'Bot' || login.endsWith('[bot]')),
    );
  }

  final String login;
  final String avatarUrl;
  final String htmlUrl;
  final int contributions;
  final bool isBot;

  Contributor addContributions(int extra) {
    return Contributor(
      login: login,
      avatarUrl: avatarUrl,
      htmlUrl: htmlUrl,
      contributions: contributions + extra,
      isBot: isBot,
    );
  }

  Map<String, dynamic> toJson() => {
    'login': login,
    'avatarUrl': avatarUrl,
    'htmlUrl': htmlUrl,
    'contributions': contributions,
    'isBot': isBot,
  };
}
